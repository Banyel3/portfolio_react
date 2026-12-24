// Opens every page, picture and link of the site and fails on anything dead.
//   node scripts/check-site.mjs                        the live site
//   node scripts/check-site.mjs http://localhost:3000  a local build
const base = (process.argv[2] ?? "https://www.vancornelio.dev").replace(/\/$/, "");
const problems = [];
const unsure = [];

const get = (url, options) =>
  fetch(url, { signal: AbortSignal.timeout(20_000), headers: { "user-agent": "Mozilla/5.0 (site check)" }, ...options });
const found = (html, tag, attribute) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*?\\s${attribute}="([^"]+)"`, "g"))].map((m) => m[1].replaceAll("&amp;", "&"));

async function checkPicture(url, page) {
  const res = await get(url).catch((err) => err);
  if (!res.ok || !res.headers.get("content-type")?.startsWith("image/"))
    problems.push(`${page}: picture ${url} is broken (${res.status ?? res.message})`);
}

async function checkLink(url, page) {
  try {
    const res = await get(url);
    const refusesRobots = res.status === 999;
    if (res.status === 404 || res.status === 410 || (res.status >= 500 && !refusesRobots))
      problems.push(`${page}: ${url} answers ${res.status}`);
    else if (/\/(login|sign-?in)$/.test(new URL(res.url).pathname)) problems.push(`${page}: ${url} stops at a login page`);
    else if (!res.ok) unsure.push(`${url} refuses robots (${res.status})`);
  } catch (err) {
    const reason = err.cause?.code ?? err.name;
    if (reason === "ENOTFOUND") problems.push(`${page}: ${url} no longer exists`);
    else unsure.push(`${url} did not answer (${reason})`);
  }
}

const sitemap = await (await get(`${base}/sitemap.xml`)).text();
const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const home = await (await get(`${base}/`)).text();
const projects = [...new Set(found(home, "a", "href").filter((href) => href.startsWith("/work/")))];
if (projects.length === 0) problems.push("the home page shows no projects");
for (const path of projects) if (!listed.includes(path)) problems.push(`the sitemap leaves out ${path}`);

const seen = new Map();
await Promise.all(
  [...new Set(["/", ...listed, ...projects])].map(async (path) => {
    const res = await get(base + path);
    const html = await res.text();
    if (res.status !== 200) problems.push(`${path} answers ${res.status}`);
    for (const src of found(html, "img", "src")) if (!src.startsWith("data:")) seen.set(new URL(src, base).href, [checkPicture, path]);
    for (const href of found(html, "a", "href")) {
      const url = new URL(href, base + path);
      if (url.origin === base && url.hash) {
        const target = url.pathname === path ? html : home;
        if (!target.includes(`id="${url.hash.slice(1)}"`)) problems.push(`${path}: ${href} points nowhere`);
      } else if (url.protocol.startsWith("http")) seen.set(url.href, [checkLink, path]);
    }
  }),
);
await Promise.all([...seen].map(([url, [check, page]]) => check(url, page)));

const unknown = await get(`${base}/work/no-such-project`, { redirect: "manual" });
if (unknown.status !== 307 || new URL(unknown.headers.get("location"), base).pathname !== "/")
  problems.push(`an unknown project page answers ${unknown.status} instead of going home`);

console.log(`${base}: ${seen.size} links and pictures opened, ${problems.length} broken`);
for (const line of problems) console.log(`  broken  ${line}`);
for (const line of unsure) console.log(`  unsure  ${line}`);
process.exitCode = problems.length ? 1 : 0;
