// CC-16: contact form submit endpoint (Cloudflare Pages Function).
// Delivers each message two ways, using whichever is configured:
//   KV copy:    binding CONTACT_KV
//   Inbox mail: secret RESEND_API_KEY + var CONTACT_FROM (a sender on a domain
//               verified in Resend), sent to contact@cozycrates.org
// A message counts as received when at least one of the two succeeds.
// Spam defence: hidden honeypot field always; Cloudflare Turnstile when
// TURNSTILE_SECRET is set (client sends the token as `cf-turnstile-response`).

interface KVLike {
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

interface Env {
  CONTACT_KV?: KVLike;
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY?: string;
  CONTACT_FROM?: string;
}

const CONTACT_TO = "contact@cozycrates.org";

const MAX = { name: 100, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return json({ ok: false, error: "Invalid request." }, 400);
  }
  const data = parsed as Record<string, unknown>;
  for (const k of ["name", "email", "message", "website", "cf-turnstile-response"]) {
    if (data[k] !== undefined && typeof data[k] !== "string") {
      return json({ ok: false, error: "Invalid request." }, 400);
    }
  }

  // Honeypot: bots fill the hidden field. Pretend success, store nothing.
  if (typeof data.website === "string" && data.website.trim() !== "") {
    return json({ ok: true });
  }

  const name = ((data.name as string | undefined) ?? "").trim();
  const email = ((data.email as string | undefined) ?? "").trim();
  const message = ((data.message as string | undefined) ?? "").trim();

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > MAX.name) errors.name = "Name is too long.";
  if (!email || !EMAIL_RE.test(email) || email.length > MAX.email)
    errors.email = "Please enter a valid email address.";
  if (!message) errors.message = "Please enter a message.";
  else if (message.length > MAX.message) errors.message = "Message is too long (5,000 characters max).";
  if (Object.keys(errors).length) return json({ ok: false, error: "Please check the form.", fields: errors }, 400);

  if (env.TURNSTILE_SECRET) {
    const token = ((data["cf-turnstile-response"] as string | undefined) ?? "");
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET);
    form.append("response", token);
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) form.append("remoteip", ip);
    try {
      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: form,
      });
      const result = (await res.json()) as { success?: boolean };
      if (!result.success) return json({ ok: false, error: "Spam check failed. Please try again." }, 403);
    } catch {
      return json({ ok: false, error: "Spam check unavailable. Please try again." }, 502);
    }
  }

  const canEmail = !!(env.RESEND_API_KEY && env.CONTACT_FROM);
  if (!env.CONTACT_KV && !canEmail) {
    return json({ ok: false, error: "Sending messages is not available right now." }, 503);
  }

  const id = crypto.randomUUID();
  const receivedAt = new Date().toISOString();
  let delivered = false;

  if (env.CONTACT_KV) {
    try {
      await env.CONTACT_KV.put(
        `msg:${receivedAt}:${id}`,
        JSON.stringify({ id, receivedAt, name, email, message }),
      );
      delivered = true;
    } catch (err) {
      console.error("contact: KV put failed", id, err);
    }
  }

  if (canEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.RESEND_API_KEY}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from: env.CONTACT_FROM,
          to: [CONTACT_TO],
          reply_to: email,
          subject: `Website message from ${name.replace(/\s+/g, " ")}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        }),
      });
      if (res.ok) delivered = true;
      else console.error("contact: email send failed", id, res.status);
    } catch (err) {
      console.error("contact: email send failed", id, err);
    }
  }

  if (!delivered) {
    return json({ ok: false, error: "We could not send your message." }, 502);
  }
  return json({ ok: true });
};

export const onRequest = async (): Promise<Response> =>
  new Response(JSON.stringify({ ok: false, error: "Method not allowed." }), {
    status: 405,
    headers: { "content-type": "application/json", allow: "POST" },
  });
