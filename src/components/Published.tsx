"use client";
import { useEffect, useState } from "react";
import { projectId } from "@/lib/sanity/client";
import { active, tr, pictures } from "@/lib/sanity/content";
import type { Live, Notice, Photo, Localized } from "@/lib/sanity/types";
import type { Lang } from "@/config/site";
import { PortableText, type PortableTextBlock } from "@portabletext/react";
import { Gallery } from "./Flow";

export function usePublished() {
  const [data, set] = useState<Live>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    if (!projectId) return;
    let mounted = true,
      last = 0;
    function load() {
      if (document.hidden || Date.now() - last < 300000) return;
      last = Date.now();
      import("@/lib/sanity/refresh")
        .then((m) => m.refresh())
        .then((value) => {
          if (mounted) {
            set(value);
            fail(false);
          }
        })
        .catch(() => {
          if (mounted) fail(true);
        });
    }
    load();
    const timer = setInterval(load, 310000);
    document.addEventListener("visibilitychange", load);
    return () => {
      mounted = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);
  return { data, failed, loading: !!projectId && !data && !failed };
}
export function Album({ photos, lang, close }: { photos?: Photo[]; lang: Lang; close: string }) {
  const items = pictures(photos);
  return items.length ? <Gallery items={items} lang={lang} close={close} empty="" /> : null;
}
export function Rich({ value, lang }: { value?: Localized<PortableTextBlock[]>; lang: Lang }) {
  const blocks = value?.[lang]?.length ? value[lang] : value?.en;
  return blocks?.length ? <PortableText value={blocks} /> : null;
}
export function Notices({
  items,
  banner,
  lang,
  close,
}: {
  items?: Notice[];
  banner?: string;
  lang: Lang;
  close: string;
}) {
  const [dismissed, hide] = useState(""),
    [now, update] = useState(0);
  useEffect(() => {
    if (!items?.length) return;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const at = Date.now();
      update(at);
      const next = Math.min(
        ...(items || [])
          .flatMap((n) => [Date.parse(n.published), Date.parse(n.expires || "")])
          .filter((n) => n > at),
      );
      if (Number.isFinite(next)) timer = setTimeout(tick, Math.min(next - at + 10, 2147483647));
    }
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [items]);
  if (!now) return null;
  return items
    ?.filter((n) => active(n, now) && (n.homepage || banner === n._id) && dismissed !== n._id)
    .map((n) => (
      <aside key={n._id} className="wrap cms-notice">
        {n._id === banner && (
          <button aria-label={close} onClick={() => hide(n._id)}>
            ×
          </button>
        )}
        <details>
          <summary>{tr(n.title, lang)}</summary>
          <p>{tr(n.summary, lang)}</p>
          <Rich value={n.body} lang={lang} />
          <Album photos={n.image ? [n.image] : []} lang={lang} close={close} />
        </details>
      </aside>
    ));
}
