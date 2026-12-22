// Runs after `vite build`. Cloudflare Pages serves /our-mission from
// our-mission.html and answers unknown paths with 404.html and a 404 status.
import { readFileSync, writeFileSync } from "node:fs";

const meta = JSON.parse(readFileSync("src/pageMeta.json", "utf8"));
const shell = readFileSync("dist/index.html", "utf8");

function page(title, path) {
  if (!shell.includes("<title>")) throw new Error("no <title> in dist/index.html");
  const html = shell.replace(/<title>.*<\/title>/, `<title>${title}</title>`);
  if (path === null) {
    return html.replace("</title>", '</title>\n    <meta name="robots" content="noindex" />');
  }
  return html
    .replace(/(property="og:url" content=")[^"]*/, `$1${meta.origin}${path}`)
    .replace(/(property="og:title" content=")[^"]*/, `$1${title}`);
}

for (const [path, title] of Object.entries(meta.pages)) {
  writeFileSync(`dist${path}.html`, page(title, path));
}
writeFileSync("dist/404.html", page(meta.notFound, null));

const urls = ["/", ...Object.keys(meta.pages)]
  .map((path) => `  <url><loc>${meta.origin}${path}</loc></url>`)
  .join("\n");
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);
