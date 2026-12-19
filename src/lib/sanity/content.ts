import { createImageUrlBuilder } from "@sanity/image-url";
import { config, projectId } from "./client";
import type { Localized, Photo, Snapshot, Spot, Notice } from "./types";
import { services, statuses, site as local, type Lang } from "../../config/site";
import type { Place } from "../../config/coverage";
import type { Copy } from "../../locales/en";
const builder = projectId ? createImageUrlBuilder(config) : null;
export const tr = (v: Localized | null | undefined, l: Lang, fallback = "") =>
  v?.[l]?.trim() || v?.en?.trim() || fallback;
export const both = (v?: Localized) => ({ en: tr(v, "en"), ha: tr(v, "ha") });
export const url = (s?: string, domain?: string) => {
  try {
    const u = new URL(s || "");
    return u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      (!domain || (u.hostname === domain && u.pathname.length > 1))
      ? u.href
      : "";
  } catch {
    return "";
  }
};
export const destination = (s?: string, fallback = "") =>
  s && /^#[a-z-]+$/.test(s) ? s : url(s) || fallback;
export function image(p?: Photo, width = 1000, height?: number) {
  if (!builder || !p?.asset?._ref) return "";
  try {
    let b = builder.image(p).width(width).auto("format").quality(82);
    if (height) b = b.height(height).fit("crop");
    return b.url();
  } catch {
    return "";
  }
}
export function pictures(photos?: Photo[]) {
  return (photos || [])
    .filter((p) => p?.alt?.en && image(p))
    .map((p) => ({
      src: image(p, 1200, 750),
      thumb: image(p, 640, 400),
      alt: both(p.alt),
      caption: both(p.caption || p.alt),
      credit: p.credit,
    }));
}
export function places(data: Spot[]): Place[] {
  return data.flatMap((p) => {
    const c = p.coordinates;
    if (
      !p.showOnMap ||
      !p.title?.en ||
      !c ||
      !Number.isFinite(c.lat) ||
      !Number.isFinite(c.lng) ||
      Math.abs(c.lat) > 90 ||
      Math.abs(c.lng) > 180 ||
      !statuses.includes(p.status) ||
      /^(drafts|versions)\./.test(p._id)
    )
      return [];
    return [
      {
        id: p._id,
        latitude: c.lat,
        longitude: c.lng,
        area: p.area,
        city: p.city,
        state: p.state,
        lga: p.lga,
        name: both(p.title),
        description: both(p.summary),
        detail: both(p.description),
        address: both(p.address),
        landmark: both(p.landmark),
        status: p.status,
        services: (p.services || []).filter((s) => services.includes(s)),
        radiusMetres: p.radiusMetres && p.radiusMetres > 0 ? p.radiusMetres : undefined,
        updated: p.verified,
        launch: p.launched || p.estimatedLaunch,
        photos: pictures(p.photos),
      },
    ];
  });
}
export function active(n: Notice, now: number) {
  return Date.parse(n.published) <= now && (!n.expires || Date.parse(n.expires) > now);
}
export function content(data: Snapshot, lang: Lang, copy: Copy) {
  const { home: h, general: g, app, contact: c } = data;
  const t = { ...copy, policies: [...copy.policies] };
  const read = (v?: Localized, fallback = "") => tr(v, lang, fallback);
  for (const key of [
    "tag",
    "intro",
    "explore",
    "discover",
    "solutions",
    "serviceNote",
    "mapTitle",
    "mapNote",
    "flowTitle",
    "flowNote",
    "stepsTitle",
    "aboutTitle",
    "aboutCopy",
    "why",
    "partner",
    "partnerText",
    "expand",
    "expandCopy",
    "fieldTitle",
    "questions",
  ] as const)
    t[key] = read(h?.[key], copy[key]);
  if (h?.headline?.en) t.headline = [read(h.headline), read(h.accent)];
  if (!h?.aboutCopy) t.aboutCopy = read(g?.description, t.aboutCopy);
  if (!h?.intro) t.intro = read(g?.summary, t.intro);
  if (h?.flow?.length === 5) t.flow = h.flow.map((e) => [read(e.title), read(e.description)]);
  if (h?.steps?.length) t.steps = h.steps.map((e) => [read(e.title), read(e.description)]);
  if (h?.values?.length) t.values = h.values.map((e) => read(e));
  t.appTitle = read(app?.title, t.appTitle);
  t.appCopy = read(app?.description, t.appCopy);
  t.support = read(c?.title, t.support);
  t.title = read(g?.tagline, t.title);
  const origin = url(g?.website) || local.url;
  const site = {
    ...local,
    name: g?.companyName || local.name,
    url: origin ? new URL(origin).origin : "",
    logo: image(g?.lightLogo, 144) || local.logo,
    darkLogo: image(g?.darkLogo, 144),
    social: Object.fromEntries(
      [...(g?.social || []), ...(c?.social || [])]
        .filter((x) => url(x.url))
        .map((x) => [x.label, url(x.url)]),
    ),
    stores: app
      ? {
          "Google Play":
            app.androidStatus === "published" ? url(app.androidUrl, "play.google.com") : "",
          "App Store": app.iosStatus === "published" ? url(app.iosUrl, "apps.apple.com") : "",
        }
      : local.stores,
  };
  return { t, site };
}
