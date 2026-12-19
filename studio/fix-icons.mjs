import { readFile, writeFile } from "node:fs/promises";

// Sanity's Favicons component hardcodes /static even with project.basePath set.
const index = new URL("./dist/index.html", import.meta.url);
const html = await readFile(index, "utf8");
await writeFile(index, html.replaceAll('href="/static/', 'href="/studio/static/'));
