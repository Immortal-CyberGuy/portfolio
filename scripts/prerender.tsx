import { renderToString } from "react-dom/server";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { App } from "../src/App";
import { pages, profile, work } from "../src/content";
const template = await readFile("dist/index.html", "utf8");
const url =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "");
const origin = url ? new URL(url).origin : "";
for (const path of pages) {
  const p = work.find((p) => p.path === path);
  const title =
    p?.name ||
    (
      {
        "/recruiter": "Recruiter overview",
        "/resume": "Résumé",
        "/404": "Page not found",
      } as Record<string, string>
    )[path] ||
    "";
  const label = title
    ? title + " — Shubham Garg"
    : "Shubham Garg — The Immortal System";
  const description = p?.summary || profile.intro;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "Software Engineer",
    sameAs: [profile.github, profile.linkedin, profile.leetcode],
    ...(origin ? { url: origin } : {}),
  };
  const head = [
    "<title>" + label + "</title>",
    '<meta name="description" content="' + description + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + label + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:image" content="' + origin + '/share.png">',
    '<meta name="twitter:card" content="summary_large_image">',
    path === "/404"
      ? '<meta name="robots" content="noindex">'
      : origin
        ? '<link rel="canonical" href="' +
          origin +
          path +
          '"><meta property="og:url" content="' +
          origin +
          path +
          '">'
        : "",
    '<script type="application/ld+json">' +
      JSON.stringify(person) +
      "</script>",
    "<noscript><style>.interactive,.hero .hint{display:none!important}nav{display:flex;flex-wrap:wrap;position:static;font-size:14px;padding:0;width:auto;box-shadow:none}.nav{height:auto;padding:15px 0;flex-wrap:wrap}.nav-right{margin:10px 0}#skills button{pointer-events:none}</style></noscript>",
  ].join("\n");
  const markup = renderToString(<App path={path} />);
  const route =
    path === "/404"
      ? "dist/404.html"
      : "dist" + (path === "/" ? "" : path) + "/index.html";
  await mkdir(route.substring(0, route.lastIndexOf("/")), { recursive: true });
  await writeFile(
    route,
    template
      .replace(/<title>.*?<\/title>/, () => head)
      .replace(
        '<div id="root"></div>',
        () => '<div id="root">' + markup + "</div>",
      ),
  );
}
if (origin)
  await writeFile(
    "dist/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      pages
        .filter((p) => p !== "/404")
        .map((p) => "<url><loc>" + origin + p + "</loc></url>")
        .join("") +
      "</urlset>",
  );
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\n" +
    (origin ? "Sitemap: " + origin + "/sitemap.xml\n" : ""),
);
