import { useEffect, useRef, useState } from "react";

// Turnstile is optional: set VITE_TURNSTILE_SITEKEY at build time together with
// TURNSTILE_SECRET on the Pages project. Set both or neither.
const TURNSTILE_SITEKEY = (import.meta as unknown as { env: Record<string, string | undefined> }).env
  .VITE_TURNSTILE_SITEKEY;

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const impactStats = [
  { value: "100", label: "Crates delivered to Hurricane Ian survivors" },
  { value: "2,500 mi", label: "Round-trip response to reach Florida shelters" },
  { value: "100%", label: "Focused on children's emotional comfort" },
];

export default function HowToHelp() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [tsToken, setTsToken] = useState("");
  const tsBox = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!TURNSTILE_SITEKEY || status === "sent") return;
    function mount() {
      if (!window.turnstile || !tsBox.current || tsId.current) return;
      tsId.current = window.turnstile.render(tsBox.current, {
        sitekey: TURNSTILE_SITEKEY,
        callback: (t: string) => setTsToken(t),
        "expired-callback": () => setTsToken(""),
        "error-callback": () => setTsToken(""),
      });
    }
    if (window.turnstile) {
      mount();
      return;
    }
    const sc = document.createElement("script");
    sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    sc.async = true;
    sc.onload = mount;
    document.head.appendChild(sc);
  }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (TURNSTILE_SITEKEY && !tsToken) {
      setError("Please wait for the spam check to finish, then try again.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setError("");
    setFieldErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...formData, website: honeypot, "cf-turnstile-response": tsToken }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fields?: Record<string, string>;
      };
      if (res.ok && body.ok) {
        setStatus("sent");
        return;
      }
      setFieldErrors(body.fields ?? {});
      setError(body.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    if (TURNSTILE_SITEKEY) {
      window.turnstile?.reset(tsId.current);
      setTsToken("");
    }
    setStatus("error");
  }

  return (
    <>
      {/* Hero banner */}
      <section className="bg-cc-black py-16 text-center md:py-24">
        <h1 className="font-heading text-4xl font-bold text-white md:text-5xl">
          How to <span className="text-cc-green">Help</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl px-4 text-gray-400">
          Every contribution helps us bring comfort and hope to children in need
        </p>
      </section>

      {/* Impact band */}
      <section className="bg-cc-off-white py-12 md:py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="grid gap-8 text-center sm:grid-cols-3">
            {impactStats.map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-4xl font-bold text-cc-green-dark md:text-5xl">
                  {stat.value}
                </p>
                <p className="mx-auto mt-2 max-w-xs text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ways to support */}
      <section className="bg-white py-12 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-3 text-center font-heading text-3xl font-bold">
            Ways to <span className="text-cc-green">Support</span>
          </h2>
          <p className="mx-auto mb-12 max-w-3xl text-center text-gray-700">
            We are actively preparing for hurricane season, assembling crates full of blankets,
            toys, backpacks and activity books to reach more children in affected communities.
            Here are three ways you can help right now.
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Donate */}
            <div className="flex flex-col rounded-lg border border-gray-200 p-8 text-center transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cc-green-light">
                <svg className="h-8 w-8 text-cc-green-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="font-heading text-xl font-bold">Donate</h3>
              <p className="mt-3 flex-1 text-sm text-gray-600">
                Give directly through our GoFundMe campaign. Every dollar funds comfort crates for
                children in crisis.
              </p>
              <a
                href="https://gofund.me/bee1cc79e"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block rounded bg-cc-green px-6 py-2.5 font-heading font-bold text-cc-black transition-colors hover:bg-cc-green-dark"
              >
                View Campaign
              </a>
            </div>

            {/* Make blankets */}
            <div className="flex flex-col rounded-lg border border-gray-200 p-8 text-center transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cc-green-light">
                <svg className="h-8 w-8 text-cc-green-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h3 className="font-heading text-xl font-bold">Make Blankets</h3>
              <p className="mt-3 flex-1 text-sm text-gray-600">
                Gather your group and make the hand-tied blankets that go in every crate. Our
                no-sew instructions make it easy, no sewing required.
              </p>
              <a
                href="/cozy-crates-no-sew-blanket.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block rounded bg-cc-green px-6 py-2.5 font-heading font-bold text-cc-black transition-colors hover:bg-cc-green-dark"
              >
                Get the Instructions
              </a>
              <a
                href="mailto:cozycratesorg@gmail.com"
                className="mt-3 text-sm text-cc-green-dark hover:underline"
              >
                Email us to volunteer
              </a>
            </div>

            {/* Mail a gift */}
            <div className="flex flex-col rounded-lg border border-gray-200 p-8 text-center transition-shadow hover:shadow-md">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cc-green-light">
                <svg className="h-8 w-8 text-cc-green-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-heading text-xl font-bold">Send a Gift or Check</h3>
              <p className="mt-3 flex-1 text-sm text-gray-600">
                Mail new supplies or a check and we will pack them into crates for children
                affected by the next disaster.
              </p>
              <p className="mt-6 text-sm font-medium text-gray-700">
                Cozy Crates
                <br />
                240 Leons Pl
                <br />
                Lyons, CO 80540
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section className="bg-cc-off-white py-12 md:py-20">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="mb-8 text-center font-heading text-3xl font-bold">
            Leave a <span className="text-cc-green">Message!</span>
          </h2>

          {status === "sent" ? (
            <div className="rounded-lg bg-cc-green-light p-8 text-center">
              <p className="font-heading text-xl font-bold text-cc-green-dark">
                Thank you for reaching out!
              </p>
              <p className="mt-2 text-gray-700">
                We received your message. Thank you for supporting Cozy Crates.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
            <fieldset disabled={status === "sending"} className="m-0 min-w-0 space-y-6 border-0 p-0">
              {/* Honeypot: hidden from people, filled by bots */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="website">Leave this field empty</label>
                <input
                  type="text"
                  id="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  className="w-full rounded border border-gray-300 px-4 py-3 focus:border-cc-green focus:outline-none focus:ring-1 focus:ring-cc-green"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  aria-invalid={!!fieldErrors.name}
                />
                {fieldErrors.name && <p className="mt-1 text-sm text-red-700">{fieldErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  className="w-full rounded border border-gray-300 px-4 py-3 focus:border-cc-green focus:outline-none focus:ring-1 focus:ring-cc-green"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  aria-invalid={!!fieldErrors.email}
                />
                {fieldErrors.email && <p className="mt-1 text-sm text-red-700">{fieldErrors.email}</p>}
              </div>
              <div>
                <label htmlFor="message" className="mb-1 block text-sm font-medium text-gray-700">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  className="w-full rounded border border-gray-300 px-4 py-3 focus:border-cc-green focus:outline-none focus:ring-1 focus:ring-cc-green"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  aria-invalid={!!fieldErrors.message}
                />
                {fieldErrors.message && <p className="mt-1 text-sm text-red-700">{fieldErrors.message}</p>}
              </div>
              {TURNSTILE_SITEKEY && <div ref={tsBox} />}
              {status === "error" && (
                <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                  {error} You can also email us at{" "}
                  <a href="mailto:contact@cozycrates.org" className="font-medium underline">
                    contact@cozycrates.org
                  </a>
                  .
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded bg-cc-green py-3 font-heading text-lg font-bold text-cc-black transition-colors hover:bg-cc-green-dark disabled:opacity-60"
              >
                {status === "sending" ? "Sending..." : "Send Message"}
              </button>
            </fieldset>
            </form>
          )}

          <div className="mt-8 text-center text-sm text-gray-600">
            <p>
              Or email us directly at{" "}
              <a href="mailto:contact@cozycrates.org" className="text-cc-green-dark hover:underline">
                contact@cozycrates.org
              </a>
            </p>
            <p className="mt-1">240 Leons Pl, Lyons, CO 80540</p>
          </div>
        </div>
      </section>
    </>
  );
}
