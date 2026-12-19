# Haleems Network public website

Standalone bilingual static site built with Next.js App Router, React, strict TypeScript, Tailwind CSS, Lucide, Geist, Motion, next-themes and MapLibre GL. The English home is at / and Hausa at /ha/. Both have privacy, terms and acceptable-use pages. No account service, API, database, secrets or parent repository are needed. The phone walkthrough uses a welcome screenshot and animated sample fields. It cannot sign in or connect a device.

## Run locally

Use Node.js 22.14+ and npm from this directory.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000/. The device theme is the initial default. Clicking the theme icon saves an explicit preference. The signal animation and three phone angles respect reduced motion. The demo holds Connected for 1.5 seconds, then demonstrates plan selection, payment and a ready voucher. A third scene shows simulated distances in Kano. The three scenes repeat every 22.5 seconds. These illustrative locations are independent of the coverage directory and use no device location.

## Build and check

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run preview
```

Tests use Playwright with installed Google Chrome. They start a preview on loopback port 4173 or reuse one. Use TEST_URL=http://127.0.0.1:4080 npm test for Docker. Tests include keyboard, mobile layout, language, theme, map failure, routes and demo controls. Live tiles need internet. The populated-map test is opt-in. In a disposable copy only, with an empty coverage array, generate temporary data as follows.

```sh
node - <<'JS'
const fs=require('fs');const p='src/config/coverage.ts';
const fake=["North","East","West","South"].map((v,i)=>({name:{en:"Sample "+v,ha:"Gwaji "+v},id:String(i),state:"Sample",area:v,city:"Test",latitude:[12,12.08,11.92,12.000002][i],longitude:[8.52,8.60,8.44,8.520002][i],status:["available","deploying","soon","planned"][i],services:["wifi"],description:{en:"Test only",ha:"Gwaji"},updated:"2026-12-19"}));
fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('= [];','= '+JSON.stringify(fake)+';'));
JS

npm run build
MAP_FIXTURES=1 npm test -- -g 'test-only places'
```

Ensure no other preview is using 4173 for this test. Never publish the fixture copy.

## Publish

Leave NEXT_PUBLIC_SITE_URL empty for private previews. These block indexing. Export the approved HTTPS origin without a path before npm run build so prepare.mjs and Next receive the same value. Docker Compose takes it from the shell or .env (see .env.example). Rebuild on any change. The production origin drives canonical links, alternate languages, social previews, sitemap and robots. Draft policies remain excluded from indexing. After legal approval update the draft labels, robots metadata and prepare.mjs paths together.

```sh
docker compose -f compose.yaml up -d --build
```

Browse http://127.0.0.1:4080/. The separate Compose project serves static files through Nginx. Stop with docker compose -f compose.yaml down. For other hosting, upload only the contents of out/ to the domain root. Use nginx.conf as a server block with the document root adjusted. Preserve directory index files, 404.html, JavaScript MIME for .mjs, and immutable caching for hashed assets only. Terminate HTTPS at the proxy or server for location permission. Check deep links such as /ha/privacy/ and map workers after deployment.

## Content and approvals

- Edit src/config/site.ts. Set contact.email, international phone and WhatsApp digits including country code. Use approved HTTPS links for social and stores (Google Play and App Store). Empty fields suppress unavailable actions. Set availability by service to available, deploying, soon or planned only with approval. Leave unknowns null. Add approved milestones and gallery entries with bilingual captions and alt text. Keep optimized photos under public/images.
- Keep the primary H in public/brand/haleems.svg and horizontal lettering in public/brand/wordmark.svg. If the SVG artboard changes, check header cropping in src/app/globals.css. The build generates icons and the share card. Refresh public/images/app.png from a clean 390 × 844 welcome screen without customer information. Demo.tsx contains the presentation sequence.
- Edit src/locales/en.ts and ha.ts together. Keep array order aligned with service and navigation keys. Check both languages on mobile and get native Hausa review. Confirm operator, support details, privacy practices, map disclosures and all policy wording before launch.
- Add approved public areas to src/config/coverage.ts using the Place type. Give each a stable ID, localized name and description, state, city, area, latitude, longitude, status, service keys and ISO update date. Use radiusMetres only for approved approximate ranges. Never publish router coordinates, equipment identifiers or customer records. An empty list makes no coverage claims.
- Set site.tiles centre (longitude first), zoom, light and dark style URLs and attribution together. The map loads on demand. Retain OpenFreeMap, OpenMapTiles and OpenStreetMap credits and provider links. Check provider terms, capacity, cross-origin access, fonts and sprites before launch. All browser configuration is public.

## Move to a separate repository

Copy the directory including dotfiles, package-lock.json, tests and public assets. Exclude node_modules, .next, out, test-results, playwright-report, local environment files and generated files listed in .gitignore. Keep .env.example. Run npm ci and the checks above in the new location. Initialize Git there when ready, review the staged files and add the intended remote. No nested repository is needed for the preview.

## Vercel deployment

Import the repository root as one project. The `app` service serves the static site.
The `studio` service serves Sanity Studio at `/studio`, including direct links to
editor screens. Both use Sanity's hosted Content Lake independently, so there
are no service bindings.

1. Add `haleemsnetwork.com` in Vercel Domains and apply the DNS records Vercel shows.
2. Set `NEXT_PUBLIC_SITE_URL=https://haleemsnetwork.com` for Production only.
   Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and `SANITY_STUDIO_PROJECT_ID` to the same
   Sanity project ID. Set `NEXT_PUBLIC_SANITY_DATASET` and `SANITY_STUDIO_DATASET`
   to the same publicly readable dataset (default `production`).
3. In Sanity Manage, add `https://haleemsnetwork.com` as a CORS origin with
   credentials enabled. Use the origin without the Studio path. Grant editors
   access through Sanity project membership.
4. Deploy after setting the variables. Check `/`, `/ha/`, and `/studio`, sign in,
   and refresh a document link. Redeploy after publishing content because the
   website snapshots published documents during the build.

For local integration, run `npm ci` and `npm ci --prefix studio`, then
`npx vercel link` and `npx vercel dev` from the root. Allow the exact local
origin in Sanity CORS for local sign-in.
