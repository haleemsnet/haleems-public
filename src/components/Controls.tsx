"use client";
import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { ArrowUpRight, Sun, Moon, Menu, X, Globe, ChevronDown } from "lucide-react";
import { animate } from "motion/mini";
import { sections, route, type Lang } from "@/config/site";
import type { Copy } from "@/locales/en";
import Image from "next/image";

export function Provider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          target.classList.toggle("in-view", isIntersecting);
          if (
            isIntersecting &&
            !motion.matches &&
            target.classList.contains("stage") &&
            !target.hasAttribute("data-seen")
          ) {
            target.setAttribute("data-seen", "");
            animate(
              target as HTMLElement,
              { transform: ["translateY(36px) rotate(3deg)", "translateY(0) rotate(0deg)"] },
              { duration: 0.66, ease: "easeOut" },
            );
          }
          if (isIntersecting && !motion.matches && !target.hasAttribute("data-seen")) {
            target.setAttribute("data-seen", "");
            animate(
              target as HTMLElement,
              { opacity: [0.72, 1], transform: ["translateY(14px)", "translateY(0)"] },
              { duration: 0.4, ease: "easeOut" },
            );
          }
        }),
      { rootMargin: "30px" },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      storageKey="haleems-appearance"
      enableSystem
    >
      {children}
    </ThemeProvider>
  );
}
export function Header({
  brand: site,
  hidden,
  preferred,
  lang,
  page,
  t,
}: {
  brand: { logo: string; darkLogo: string; wordmark: string; name: string };
  hidden: string[];
  preferred?: string;
  lang: Lang;
  page: string;
  t: Pick<Copy, "nav" | "skip" | "theme" | "modes" | "language" | "menu" | "check" | "close">;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [active, setActive] = useState("home"),
    [open, setOpen] = useState(false);
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try {
      if (!page && lang === "en" && (localStorage.getItem("haleems-lang") || preferred) === "ha")
        location.replace("/ha/" + location.hash);
    } catch {}
    function scroll() {
      let name = "home";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 155) name = id;
      }
      setActive(name);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && button.current?.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        button.current?.focus();
      }
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("keydown", escape);
    };
  }, [lang, page, preferred]);
  useEffect(() => {
    if (!open) return;
    document.querySelector<HTMLAnchorElement>("#navigation a")?.focus();
    function dismiss(e: Event) {
      if (e.target instanceof Element && !e.target.closest("header")) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);
  const dark = ready && resolvedTheme === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header>
        <div className="wrap bar">
          <a className="brand" href={route(lang)}>
            <Image
              className="brand-symbol"
              src={(dark && site.darkLogo) || site.logo}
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
          <nav id="navigation" className={open ? "open" : ""} aria-label={t.menu}>
            {sections.map(
              (id, i) =>
                !hidden.includes(id) && (
                  <a
                    key={id}
                    href={route(lang) + "#" + id}
                    onClick={() => setOpen(false)}
                    aria-current={!page && active === id ? "location" : undefined}
                  >
                    {t.nav[i]}
                  </a>
                ),
            )}
            <a
              className="btn mobile"
              href={route(lang) + (hidden.includes("coverage") ? "#contact" : "#coverage")}
              onClick={() => setOpen(false)}
            >
              {hidden.includes("coverage") ? site.name : t.check}
            </a>
          </nav>
          <div className="tools">
            <label className="tool" title={t.language}>
              <Globe size={17} />
              {lang.toUpperCase()}
              <ChevronDown size={13} />
              <select
                aria-label={t.language}
                value={lang}
                onChange={(e) => {
                  const next = e.target.value as Lang;
                  try {
                    localStorage.setItem("haleems-lang", next);
                  } catch {}
                  location.assign(route(next, page) + location.hash);
                }}
              >
                <option value="en">English</option>
                <option value="ha">Hausa</option>
              </select>
            </label>
            <button
              className="tool"
              type="button"
              aria-label={t.theme}
              aria-pressed={dark}
              title={t.modes[dark ? 0 : 1]}
              onClick={() => setTheme(dark ? "light" : "dark")}
            >
              <Icon size={19} />
            </button>
            <a
              className="btn desktop"
              href={route(lang) + (hidden.includes("coverage") ? "#contact" : "#coverage")}
            >
              {hidden.includes("coverage") ? site.name : t.check}
              <ArrowUpRight size={17} />
            </a>
            <button
              className="mobile tool"
              ref={button}
              aria-label={open ? t.close : t.menu}
              aria-expanded={open}
              aria-controls="navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
