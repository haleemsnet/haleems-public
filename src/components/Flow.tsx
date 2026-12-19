"use client";
import { Cable, Network, RadioTower, Wifi, Smartphone, Sun, ChevronRight } from "lucide-react";
import { useState, useRef } from "react";
import { gallery as fallback, type Lang,type Local } from "@/config/site";
import Image from "next/image";
export function Flow({ items }: { items: string[][] }) {
  const [chosen, set] = useState(0);
  return (
    <div className="flow reveal">
      {[Cable, Network, RadioTower, Wifi, Smartphone].map((Icon, i) => (
        <button key={i} aria-pressed={chosen === i} onClick={() => set(i)}>
          <span>
            <Icon size={34} strokeWidth={1.6} />
            {i === 2 && <Sun size={16} />}
          </span>
          <b>{items[i][0]}</b>
          <small>{items[i][1]}</small>
          {i < 4 && <ChevronRight size={18} />}
        </button>
      ))}
      <p aria-live="polite">
        <strong>0{chosen + 1}</strong> {items[chosen][1]}
      </p>
    </div>
  );
}
export function Gallery({ lang, close, empty,items }: {items?:{src:string;thumb?:string;credit?:string;alt:Local;caption:Local}[]; lang: Lang; close: string; empty: string }) {
  const [index, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  const gallery:NonNullable<typeof items>=items??fallback; if (!gallery.length) return <p>{empty}</p>;
  const photo = gallery[index]||gallery[0];
  return (
    <div className="grid gap-4">
      {gallery.map((item, i) => (
        <button
          key={item.src+i}
          onClick={() => {
            set(i);
            ref.current?.showModal();
          }}
        >
          <Image width={800} height={500} src={item.thumb||item.src} alt={item.alt[lang]} />
          {item.caption[lang]} <small>{item.credit}</small>
        </button>
      ))}
      <dialog ref={ref} aria-label={photo.caption[lang]}>
        <button onClick={() => ref.current?.close()}>{close}</button>
        <Image src={photo.src} width={1200} height={800} alt={photo.alt[lang]} />
        {photo.caption[lang]} <small>{photo.credit}</small>
      </dialog>
    </div>
  );
}
