"use client";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Wifi,
  House,
  Building2,
  Store,
  GraduationCap,
  Users,
  Plus,
  Check,
  RadioTower,
  Camera,
  Handshake,
  ChevronLeft,
} from "lucide-react";
import {
  sections,
  services,
  availability,
  statuses,
  milestones,
  policies,
  route,
  type Lang,
} from "@/config/site";

import { Header } from "@/components/Controls";

import { Coverage } from "@/components/Coverage";
import { Flow, Gallery } from "@/components/Flow";

import { Fragment, useMemo, type ReactNode } from "react";
import type { Snapshot } from "@/lib/sanity/types";
import { content, tr, url, destination, places, pictures, image } from "@/lib/sanity/content";
import { coverage as localCoverage } from "@/config/coverage";
import { usePublished, Rich, Album, Notices } from "./Published";
import type { Copy } from "@/locales/en";
export function Website({
  initial,
  lang,
  page,
  index,
  copy,
  city,
  demo,
}: {
  initial: Snapshot;
  lang: Lang;
  page: string;
  index: number;
  copy: Copy;
  city: ReactNode;
  demo: ReactNode;
}) {
  const { data, failed, loading } = usePublished();
  const cms = useMemo(() => ({ ...initial, ...data }), [initial, data]);
  const { site, t } = useMemo(() => content(cms, lang, copy), [cms, lang, copy]);
  const coverage = useMemo(
    () => (cms.locations ? places(cms.locations) : localCoverage),
    [cms.locations],
  );
  const h = cms.home,
    app = cms.app,
    c = cms.contact;
  const legal = cms.legal?.find((x) => x.slug === page);
  const hidden = [...(h?.hiddenSections || []), ...(app?.visible === false ? ["app"] : [])];
  const shown = (name: string) => !hidden.includes(name);
  const target = (path: string | undefined, defaultId: string) => {
    const href = destination(path, "#" + defaultId);
    return href.startsWith("#") && !shown(href.slice(1)) ? "#contact" : href;
  };
  const defaults = services.map((category, i) => ({
    category,
    icon: category,
    title: { en: t.services[i][0] },
    summary: { en: t.services[i][1] },
    status: availability[category] || "unconfirmed",
    _id: category,
    slug: category,
  }));
  const offerings: import("@/lib/sanity/types").ServiceDoc[] =
    cms.services ?? (defaults as import("@/lib/sanity/types").ServiceDoc[]);
  const read = (v?: import("@/lib/sanity/types").Localized) => tr(v, lang);
  const serviceNames = Object.fromEntries(offerings.map((x) => [x.category, read(x.title)]));
  const albums = cms.albums?.flatMap((album) => {
    const categories =
      lang === "ha"
        ? [
            "Bincike",
            "Hasken rana",
            "Girkawa",
            "Mara waya",
            "Kayan aiki",
            "Aikin girkawa",
            "Al’umma",
            "An kammala",
          ]
        : [
            "Site survey",
            "Solar",
            "Installation",
            "Wireless",
            "Equipment",
            "Deployment",
            "Community",
            "Completed",
          ];
    const category =
      categories[
        [
          "survey",
          "solar",
          "installation",
          "wireless",
          "equipment",
          "deployment",
          "community",
          "completed",
        ].indexOf(album.category || "")
      ];
    return pictures([...(album.image ? [album.image] : []), ...(album.photos || [])]).map(
      (photo) => ({
        ...photo,
        credit: [
          category,
          read(album.title),
          read(album.description),
          read(album.location),
          album.captured,
          photo.credit,
        ]
          .filter(Boolean)
          .join(" · "),
      }),
    );
  });
  const { nav, skip, theme, modes, language, menu, check, close } = t;
  const validEmail = (v?: string) => (v && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? v : "");
  const number = (v?: string) => (v && /^\+?[1-9]\d{6,14}$/.test(v) ? v : "");
  const base = c || site.contact,
    email = validEmail(base.email),
    phone = number(base.phone),
    whatsapp = number(base.whatsapp).replace(/^\+/, "");
  const office = c?.office;

  const contacts = [
    [t.email, email && "mailto:" + email],
    [t.support, validEmail(c?.supportEmail) && "mailto:" + c?.supportEmail],
    [t.partner, validEmail(c?.businessEmail) && "mailto:" + c?.businessEmail],
    [t.call, number(c?.secondaryPhone) && "tel:" + c?.secondaryPhone],
    [
      read(c?.address) || t.map,
      office ? "https://www.openstreetmap.org/?mlat=" + office.lat + "&mlon=" + office.lng : "",
    ],
    [t.call, phone && "tel:" + phone],
    ["WhatsApp", whatsapp && "https://wa.me/" + whatsapp],
  ].filter((x) => x[1]);
  const contactLinks = contacts.map(([name, url]) => (
    <a key={url} href={url}>
      {name} <ArrowUpRight size={16} />
    </a>
  ));
  const company = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: cms.seo?.organization || site.name,
    description: read(cms.seo?.organizationDescription) || undefined,
    ...(site.url ? { url: site.url, logo: url(site.logo) || site.url + site.logo } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { telephone: phone } : {}),
    sameAs: Object.values(site.social),
  };
  const blocks: Record<string, ReactNode> = {
    solutions: (
      <section className="wrap space" id="solutions">
        <div className="lead">
          <div>
            <div className="kicker">{nav[1]}</div>
            <h2>{t.solutions}</h2>
          </div>
          <p>{t.serviceNote}</p>
        </div>
        <div className="services reveal">
          {offerings.map((service) => {
            const Icon =
              [Wifi, House, Building2, Store, GraduationCap, Users][
                services.indexOf(service.icon)
              ] || Wifi;
            const status = service.status;
            return (
              <article key={service._id} id={"service-" + service.slug}>
                <Icon size={32} strokeWidth={1.65} />
                <h3>{read(service.title)}</h3>
                <p>{read(service.summary)}</p>
                {read(service.description) && <p>{read(service.description)}</p>}
                <Album photos={service.image ? [service.image] : []} lang={lang} close={close} />
                {destination(service.ctaUrl) && read(service.ctaLabel) && (
                  <a className="link" href={destination(service.ctaUrl)}>
                    {read(service.ctaLabel)}
                  </a>
                )}
                <small>
                  {status && status !== "unconfirmed"
                    ? t.statuses[statuses.indexOf(status)]
                    : t.unconfirmed}
                </small>
              </article>
            );
          })}
        </div>
      </section>
    ),
    coverage: (
      <section id="coverage" className="wash">
        <div className="wrap space">
          <div className="lead">
            <div>
              <div className="kicker">{nav[2]}</div>
              <h2>{t.mapTitle}</h2>
            </div>
            <p>{t.mapNote}</p>
          </div>
          {(loading || failed) && (
            <small role="status">
              {failed
                ? lang === "en"
                  ? "Update unavailable. Showing saved information."
                  : "Ana nuna bayanan da aka adana."
                : t.loading}
            </small>
          )}
          <Coverage lang={lang} t={t} coverage={coverage} serviceNames={serviceNames} />
        </div>
      </section>
    ),
    network: (
      <section id="network" className="ink">
        <div className="wrap space">
          <div className="kicker">{nav[3]}</div>
          <h2>{t.flowTitle}</h2>
          <p>{t.flowNote}</p>
          <Flow items={t.flow} />
        </div>
      </section>
    ),
    steps: (
      <section className="wrap space">
        <h2>{t.stepsTitle}</h2>
        <ol className="steps reveal">
          {t.steps.map(([title, detail], i) => (
            <li key={title}>
              <strong>0{i + 1}</strong>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>
    ),
    app: (
      <section className="app wash" id="app">
        <div className="wrap split">
          <div className="reveal">
            <div className="kicker">{t.mobile}</div>
            <h2>{t.appTitle}</h2>
            <p>{t.appCopy}</p>
            {app?.features?.map((v, i) => (
              <p key={i}>✓ {read(v)}</p>
            ))}
            <div className="actions">
              {url(app?.webUrl) && (
                <a className="btn" href={url(app?.webUrl)}>
                  Web ↗
                </a>
              )}
              {Object.entries(site.stores).map(([name, url]) =>
                url ? (
                  <a key={name} className="btn" href={url}>
                    {name}
                    <ArrowUpRight />
                  </a>
                ) : (
                  <div className="store" key={name}>
                    <small>{t.soon}</small>
                    {name}
                  </div>
                ),
              )}
            </div>
          </div>
          {demo}
        </div>
        {app?.screenshots?.length ? (
          <div className="wrap cms-shots">
            <Album photos={app.screenshots} lang={lang} close={close} />
          </div>
        ) : null}
      </section>
    ),
    about: (
      <section id="about" className="wrap space">
        <div className="split">
          <div>
            <div className="kicker">{nav[4]}</div>
            <h2>{t.aboutTitle}</h2>
            <p>{t.aboutCopy}</p>
          </div>
          <div>
            <h3>{t.why}</h3>
            <ul className="values">
              {t.values.map((v) => (
                <li key={v}>
                  <Check size={19} />
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="split work reveal">
          <div>
            <RadioTower />
            <h3>{t.expand}</h3>
            <p>{t.expandCopy}</p>
            {cms.expansion?.length ? (
              cms.expansion.map((x) => (
                <div key={x._id}>
                  <h3>{read(x.title)}</h3>
                  <p>
                    {t.stages[x.stage]} · {read(x.location)} {x.target}
                  </p>
                  <p>{read(x.description)}</p>
                  <Album photos={x.photos} lang={lang} close={close} />
                </div>
              ))
            ) : milestones.length ? (
              milestones.map((m, i) => (
                <p key={i}>
                  <b>{t.stages[m.stage]}</b> · {m.text[lang]}
                </p>
              ))
            ) : (
              <small>{t.noDates}</small>
            )}
          </div>
          <div>
            <Camera />
            <h3>{t.fieldTitle}</h3>
            <Gallery items={albums} lang={lang} close={t.close} empty={t.fieldEmpty} />
          </div>
        </div>
      </section>
    ),
    faq: (
      <section className="wash" id="faq">
        <div className="wrap space faq">
          <div>
            <div className="kicker">{nav[5]}</div>
            <h2>{t.questions}</h2>
          </div>
          <div>
            {cms.faqs?.length
              ? cms.faqs.map((f) => (
                  <details key={f._id}>
                    <summary>
                      {read(f.question)}
                      <Plus size={20} />
                    </summary>
                    <Rich value={f.answer} lang={lang} />
                  </details>
                ))
              : t.faq.map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <Plus size={20} />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
          </div>
        </div>
      </section>
    ),
    partner: (
      <section id="partner" className="wrap space partner">
        <Handshake size={38} />
        <h2>{t.partner}</h2>
        <p>{t.partnerText}</p>
        {cms.partners?.map((p) => (
          <div key={p._id}>
            {image(p.image, 240) && (
              <Image src={image(p.image, 240)} width={120} height={68} alt={read(p.image?.alt)} />
            )}
            <b>{url(p.website) ? <a href={url(p.website)}>{p.name}</a> : p.name}</b>
            <p>{read(p.description)}</p>
          </div>
        ))}
        {contacts.length ? (
          <a className="btn" href="#contact">
            {t.contact}
            <ArrowRight size={17} />
          </a>
        ) : (
          <small>{t.noContact}</small>
        )}
      </section>
    ),
  };
  const sectionsInOrder = Array.from(
    new Set([...(h?.sectionOrder || []), ...Object.keys(blocks)]),
  ).filter((x) => Object.hasOwn(blocks, x) && shown(x));
  return (
    <>
      <Header
        hidden={hidden}
        brand={site}
        preferred={cms.general?.defaultLanguage}
        lang={lang}
        page={page}
        t={{ nav, skip, theme, modes, language, menu, check, close }}
      />
      {!page && <Notices items={cms.announcements} banner={cms.banner} lang={lang} close={close} />}
      {page ? (
        <main id="main" className="wrap legal">
          <a className="link" href={route(lang)}>
            <ChevronLeft />
            {nav[0]}
          </a>
          <h1>{read(legal?.title) || t.policies[index]}</h1>
          {legal ? (
            <>
              <p>
                {legal.effective && (lang === "ha" ? "Daga " : "Effective ")}
                {legal.effective} · {t.updated} {legal.updated} {legal.version}
              </p>
              <Rich value={legal.body} lang={lang} />
            </>
          ) : (
            <>
              <p className="draft">{t.draft}</p>
              {t.articles[index].map(([title, text]) => (
                <section key={title}>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </section>
              ))}
            </>
          )}{" "}
        </main>
      ) : (
        <main id="main">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(company).replace(/</g, "\\u003c") }}
          />
          <section id="home" className="hero">
            <div className="wrap split">
              <div className="intro">
                <div className="kicker">
                  <span className="signal">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  {t.tag}
                </div>
                <h1>
                  {t.headline[0]} <em>{t.headline[1]}</em>
                </h1>
                <p>{t.intro}</p>
                <div className="actions">
                  <a className="btn" href={target(h?.primaryUrl, "coverage")}>
                    <MapPin size={19} />
                    {t.explore}
                  </a>
                  <a href={target(h?.secondaryUrl, "network")} className="link">
                    {t.discover}
                    <ArrowRight size={18} />
                  </a>
                </div>
              </div>
              {city}
            </div>
          </section>
          {sectionsInOrder.map((key) => (
            <Fragment key={key}>{blocks[key]}</Fragment>
          ))}
        </main>
      )}
      <footer className="ink" id="contact">
        <div className="wrap">
          <div className="foot">
            <div>
              <a className="brand" href={route(lang)}>
                <Image
                  className="brand-symbol"
                  src={site.logo}
                  width={48}
                  height={48}
                  alt=""
                  loading="eager"
                />
                <span>
                  <Image
                    src={site.wordmark}
                    width={1920}
                    height={1080}
                    alt={site.name}
                    loading="eager"
                  />
                </span>
              </a>
              <p>{t.title}</p>
              {Object.entries(site.social).map(([name, url]) => (
                <a key={url} href={url}>
                  {name}
                </a>
              ))}
            </div>
            <div>
              <b>{site.name}</b>
              {sections.map(
                (v, i) =>
                  shown(v) && (
                    <a key={v} href={route(lang) + "#" + v}>
                      {nav[i]}
                    </a>
                  ),
              )}
            </div>
            <div>
              <b>{nav[1]}</b>
              {shown("solutions") &&
                offerings.map((v) => (
                  <a key={v._id} href={route(lang) + "#service-" + v.slug}>
                    {read(v.title)}
                  </a>
                ))}
            </div>
            <div>
              <b>{t.support}</b>
              {shown("app") && <a href={route(lang) + "#app"}>{t.mobile}</a>}
              {shown("partner") && <a href={route(lang) + "#partner"}>{t.partner}</a>}
              {[c?.description, c?.address, c?.businessHours, c?.supportHours].map(
                (v, i) => read(v) && <p key={i}>{read(v)}</p>,
              )}
              {contacts.length ? contactLinks : <p>{t.noContact}</p>}
            </div>
          </div>
          <div className="copyright">
            <span>
              {read(cms.general?.copyright) || "© " + new Date().getUTCFullYear() + " " + site.name}
            </span>
            <nav aria-label={t.legal}>
              {policies.map((v, i) => (
                <a href={route(lang, v)} key={v}>
                  {t.policies[i]}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
