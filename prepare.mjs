import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
await mkdir("public/brand", { recursive: true });
await copyFile("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/map-worker.mjs");
const icon = await readFile("public/brand/haleems.svg");
const mark = await sharp(icon).resize(330).png().toBuffer();
const word = await sharp("public/brand/wordmark.svg").trim().resize(780).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#f2f7ff" } })
  .composite([
    { input: mark, top: 40, left: 435 },
    { input: word, top: 392, left: 210 },
  ])
  .png()
  .toFile("public/brand/share.png");
const snapshot=JSON.parse(await readFile("src/lib/sanity/snapshot.json","utf8"))
const origin = (snapshot.general?.website || process.env.NEXT_PUBLIC_SITE_URL)?.replace(/\/+$/, "");
if (origin && (!/^https:\/\//.test(origin) || new URL(origin).origin !== origin))
  throw Error("Set an HTTPS site origin without a path");
await writeFile(
  "public/robots.txt",
  origin && snapshot.seo?.indexable !== false
    ? "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n",
);
const paths = snapshot.seo?.indexable===false?[]:["/", "/ha/"];
for(const page of snapshot.legal||[]){
 if(paths.length&&page.seo?.indexable===true&&["privacy","terms","acceptable-use"].includes(page.slug))paths.push("/"+page.slug+"/","/ha/"+page.slug+"/")
}
await writeFile(
  "public/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (origin ? paths.map((x) => "<url><loc>" + origin + x + "</loc></url>").join("") : "") +
    "</urlset>",
);
await sharp(icon).resize(180).png().toFile("public/brand/icon.png");
