import type { Metadata } from "next";
import { policies, route, type Lang } from "@/config/site";
import { en } from "@/locales/en";
import { ha } from "@/locales/ha";
import { Demo } from "@/components/Demo";
import { City } from "@/components/City";
import { Website } from "@/components/Website";
import { content, tr, url, image } from "@/lib/sanity/content";
import type { Snapshot } from "@/lib/sanity/types";
import raw from "@/lib/sanity/snapshot.json";
const snapshot = raw as unknown as Snapshot;
type Props = { params: Promise<{ path?: string[] }> };
async function info({ params }: Props) {
  const path = (await params).path ?? [],
    lang: Lang = path[0] === "ha" ? "ha" : "en";
  const page = path[lang === "ha" ? 1 : 0] ?? "",
    index = policies.findIndex((p) => p === page),
    t = lang === "ha" ? ha : en;
  const { site, t: translated } = content(snapshot, lang, t);
  return { lang, page, t: translated, index, site, copy: t };
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, page, index, t, site } = await info(props);
  const legal = snapshot.legal?.find((x) => x.slug === page);
  const seo = page ? legal?.seo : snapshot.seo;
  const title = tr(
    seo?.title,
    lang,
    tr(legal?.title, lang, t.policies[index] || t.title) + " | " + site.name,
  );
  const description = tr(
    seo?.description,
    lang,
    page ? t.policies[index] + (legal ? "" : " · " + t.draft) : t.description,
  );
  const share = image(seo?.share || snapshot.general?.share, 1200, 630) || site.url + site.share;
  return {
    title,
    description,
    icons: { icon: image(snapshot.general?.favicon, 96) || site.logo, apple: "/brand/icon.png" },
    robots: {
      index:
        !!site.url &&
        snapshot.seo?.indexable !== false &&
        (!page || (!!legal && seo?.indexable === true)),
      follow: !!site.url,
    },
    openGraph: {
      type: "website",
      locale: lang + "_NG",
      title: tr(seo?.socialTitle, lang, title),
      description: tr(seo?.socialDescription, lang, description),
      siteName: site.name,
      ...(site.url ? { images: [share], url: site.url + route(lang, page) } : {}),
    },
    ...(site.url
      ? {
          alternates: {
            canonical: url(seo?.canonical) || site.url + route(lang, page),
            languages: {
              en: site.url + route("en", page),
              ha: site.url + route("ha", page),
              "x-default": site.url + route("en", page),
            },
          },
        }
      : {}),
  };
}

export default async function Page(props: Props) {
  const { lang, page, copy, index } = await info(props);
  const initial = page
    ? {
        general: snapshot.general,
        home: snapshot.home,
        legal: snapshot.legal,
        app: snapshot.app,
        contact: snapshot.contact,
        services: snapshot.services,
      }
    : snapshot;
  return (
    <Website
      lang={lang}
      page={page}
      index={index}
      copy={copy}
      initial={initial}
      city={!page && <City label={copy.illustration} />}
      demo={!page && <Demo copy={copy.demo} />}
    />
  );
}
