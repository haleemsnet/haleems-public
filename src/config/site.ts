export const site = {
  name: "Haleems Network",
  wordmark: "/brand/wordmark.svg",
  logo: "/brand/haleems.svg",
  screen: "/images/app.png",
  share: "/brand/share.png",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "",
  contact: { email: "", phone: "", whatsapp: "" },
  social: {} as Record<string, string>,
  stores: { "Google Play": "", "App Store": "" },
  tiles: {
    attribution: '<a href="https://openfreemap.org/">OpenFreeMap</a>',
    centre: [8.52, 12] as [number, number],
    zoom: 8,
    light: "https://tiles.openfreemap.org/styles/liberty",
    dark: "https://tiles.openfreemap.org/styles/dark",
  },
};
export type Lang = "en" | "ha";
export type Local = Record<Lang, string>;
export const sections = ["home", "solutions", "coverage", "network", "about", "faq"] as const;
export const policies = ["privacy", "terms", "acceptable-use"] as const;
export const services = ["wifi", "home", "business", "pos", "campus", "community"] as const;
export type Service = (typeof services)[number];
export const statuses = ["available", "deploying", "soon", "planned","unavailable"] as const;
export type Status = (typeof statuses)[number];
export const availability: Record<Service, Status | null> = {
  wifi: null,
  home: null,
  business: null,
  pos: null,
  campus: null,
  community: null,
};
export const gallery: { src: string; caption: Local; alt: Local }[] = [];
export const milestones: {
  stage: "planned" | "surveyed" | "deploying" | "operational";
  text: Local;
}[] = [];
export function route(lang: Lang, page = "") {
  return (lang === "ha" ? "/ha/" : "/") + (page ? page + "/" : "");
}
