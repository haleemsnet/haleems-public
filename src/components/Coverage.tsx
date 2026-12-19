"use client";
import { useEffect, useState, useMemo, useRef } from "react";
import {
  MapPinned,
  Search,
  LocateFixed,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  RotateCcw,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import type { Map as GLMap, GeoJSONSource, Marker } from "maplibre-gl";
import { Gallery } from "./Flow";
import { type Place } from "@/config/coverage";
import { type Lang, site, services, statuses } from "@/config/site";
import type { Copy } from "@/locales/en";

const colors = ["#088553", "#145bf1", "#d98000", "#6b7587", "#ae4354"];
const kano = site.tiles.centre;
const coords = (p: Place): [number, number] => [p.longitude, p.latitude];
function metres([lng, lat]: [number, number], p: Place) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((p.latitude - lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) *
      Math.cos(p.latitude * rad) *
      Math.sin(((p.longitude - lng) * rad) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.min(1, Math.sqrt(h))));
}
function points(places: Place[]) {
  return {
    type: "FeatureCollection" as const,
    features: places.map((p) => ({
      type: "Feature" as const,
      properties: { id: p.id, color: colors[statuses.indexOf(p.status)] },
      geometry: { type: "Point" as const, coordinates: coords(p) },
    })),
  };
}
function radii(places: Place[]) {
  return {
    type: "FeatureCollection" as const,
    features: places
      .filter((p) => p.radiusMetres && p.radiusMetres > 0)
      .map((p) => {
        const r = (p.radiusMetres || 0) / 6371000,
          phi = (p.latitude * Math.PI) / 180;
        const ring = Array.from({ length: 64 }, (_, i) => {
          const angle = (i * Math.PI) / 32;
          const lat = Math.asin(
            Math.sin(phi) * Math.cos(r) + Math.cos(phi) * Math.sin(r) * Math.cos(angle),
          );
          const lng = Math.atan2(
            Math.sin(angle) * Math.sin(r) * Math.cos(phi),
            Math.cos(r) - Math.sin(phi) * Math.sin(lat),
          );
          return [p.longitude + (lng * 180) / Math.PI, (lat * 180) / Math.PI];
        });
        return {
          type: "Feature" as const,
          properties: { color: colors[statuses.indexOf(p.status)] },
          geometry: { type: "Polygon" as const, coordinates: [[...ring, ring[0]]] },
        };
      }),
  };
}
export function Coverage({
  lang,
  t,
  coverage,
  serviceNames,
}: {
  coverage: Place[];
  serviceNames: Record<string, string>;
  lang: Lang;
  t: Copy;
}) {
  const { resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false),
    [full, setFull] = useState(false),
    [error, fail] = useState(false),
    [ready, setReady] = useState(false);
  const [query, search] = useState(""),
    [status, filter] = useState(""),
    [selectedId, choose] = useState<string>();
  const selected = coverage.find((p) => p.id === selectedId);
  function pick(p?: Place) {
    choose(p?.id);
  }
  const [notice, say] = useState(""),
    [position, setPosition] = useState<[number, number]>();
  const container = useRef<HTMLDivElement>(null),
    map = useRef<GLMap | null>(null),
    user = useRef<Marker | null>(null),
    library = useRef<typeof import("maplibre-gl") | null>(null);
  const modal = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const places = useMemo(
    () =>
      coverage.filter(
        (p) =>
          (!status || status === p.status) &&
          [
            p.name.en,
            p.name.ha,
            p.area,
            p.city,
            p.state,
            p.lga,
            p.address?.[lang],
            p.landmark?.[lang],
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [status, query, coverage, lang],
  );
  const style = resolvedTheme === "dark" ? site.tiles.dark : site.tiles.light;
  useEffect(() => {
    if (!open) return;
    let disposed = false;
    const timer = setTimeout(() => {
      if (!map.current?.isStyleLoaded()) fail(true);
    }, 18000);
    import("maplibre-gl")
      .then((gl) => {
        if (disposed || !container.current) return;
        library.current = gl;
        gl.setWorkerUrl("/map-worker.mjs");
        const m = new gl.Map({
          container: container.current,
          style,
          center: kano,
          zoom: site.tiles.zoom,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          locale: {
            "Map.Title": t.map,
            "Marker.Title": t.you,
            "AttributionControl.ToggleAttribution": t.map,
          },
        });
        map.current = m;
        m.addControl(
          new gl.AttributionControl({
            compact: true,
            customAttribution: site.tiles.attribution,
          }),
        );
        m.once("load", () => {
          clearTimeout(timer);
          if (disposed) return;
          m.addSource("radii", { type: "geojson", data: radii([]) });
          m.addLayer({
            id: "radii",
            source: "radii",
            type: "fill",
            paint: { "fill-color": ["get", "color"], "fill-opacity": 0.14 },
          });
          m.addSource("areas", {
            type: "geojson",
            data: points([]),
            cluster: true,
            clusterRadius: 46,
            clusterMaxZoom: 15,
          });
          m.addLayer({
            id: "dots",
            source: "areas",
            type: "circle",
            paint: {
              "circle-color": ["case", ["has", "point_count"], "#103aa8", ["get", "color"]],
              "circle-radius": ["case", ["has", "point_count"], 19, 11],
              "circle-stroke-width": 3,
              "circle-stroke-color": "#fff",
            },
          });
          // Reuse an available font stack from the style provider for cluster counts.
          const fonts = m
            .getStyle()
            .layers.flatMap((layer) =>
              layer.type === "symbol" ? [layer.layout?.["text-font"]] : [],
            )
            .find(
              (font): font is string[] =>
                Array.isArray(font) && font.length > 0 && font.every((f) => typeof f === "string"),
            );
          m.addLayer({
            id: "counts",
            source: "areas",
            type: "symbol",
            filter: ["has", "point_count"],
            layout: {
              "text-field": "{point_count_abbreviated}",
              "text-size": 14,
              "text-font": fonts ?? ["Noto Sans Regular"],
            },
            paint: { "text-color": "#ffffff" },
          });
          m.on("mouseenter", "dots", () => {
            m.getCanvas().style.cursor = "pointer";
          });
          m.on("mouseleave", "dots", () => {
            m.getCanvas().style.cursor = "";
          });
          m.on("click", "dots", async (e) => {
            const f = e.features?.[0];
            if (!f || f.geometry.type !== "Point") return;
            const center = f.geometry.coordinates as [number, number];
            if (f.properties.cluster) {
              const zoom = await (m.getSource("areas") as GeoJSONSource).getClusterExpansionZoom(
                f.properties.cluster_id,
              );
              if (!disposed) m.easeTo({ center, zoom });
            } else {
              choose(f.properties.id);
              m.easeTo({ center });
            }
          });
          setReady(true);
          fail(false);
        });
        m.on("error", () => {
          if (!disposed && !m.isStyleLoaded()) fail(true);
        });
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
      clearTimeout(timer);
      user.current?.remove();
      map.current?.remove();
      map.current = null;
      setReady(false);
    };
  }, [open, style, t]);
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    (m.getSource("radii") as GeoJSONSource | undefined)?.setData(radii(places));
    (m.getSource("areas") as GeoJSONSource | undefined)?.setData(points(places));
    if (places.length && library.current) {
      const bounds = new library.current.LngLatBounds();
      places.forEach((p) => bounds.extend(coords(p)));
      m.fitBounds(bounds, { padding: 65, maxZoom: 13, duration: 420 });
    }
  }, [ready, places]);
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    if (position && library.current) {
      user.current?.remove();
      user.current = new library.current.Marker({ color: "#782bd6" }).setLngLat(position).addTo(m);
      user.current.getElement().setAttribute("aria-label", t.you);
      m.easeTo({ center: position, zoom: 13 });
    }
  }, [position, ready, t.you]);
  useEffect(() => {
    if (ready && selected)
      map.current?.easeTo({ center: coords(selected), zoom: 16, offset: [0, -58] });
  }, [ready, selected]);
  useEffect(() => {
    const el = modal.current;
    if (!el) return;
    const resize = new ResizeObserver(() => map.current?.resize());
    resize.observe(el);
    if (full) {
      document.body.style.overflow = "hidden";
      toggle.current?.focus();
    }
    function key(e: KeyboardEvent) {
      if (!full) return;
      if (e.key === "Escape") {
        setFull(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const els = Array.from(
          el!.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),[tabindex="0"]'),
        ).filter((n) => n.offsetParent);
        const first = els[0],
          last = els.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      resize.disconnect();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", key);
    };
  }, [full]);
  function locate() {
    if (!navigator.geolocation) {
      say(t.denied);
      return;
    }
    say(t.locating);
    pick(undefined);
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        say("");
        setPosition([c.longitude, c.latitude]);
      },
      () => say(t.denied),
      { timeout: 12000, maximumAge: 0 },
    );
  }
  const label = (p: Place) => t.statuses[statuses.indexOf(p.status)];
  const details = (p: Place) => (
    <>
      <strong>{p.name[lang]}</strong>
      <p>
        {p.area}, {p.city} · {p.state}
      </p>
      <span className="state" style={{ borderColor: colors[statuses.indexOf(p.status)] }}>
        {label(p)}
      </span>
      <p>{p.description[lang]}</p>
      {p.detail?.[lang] && <p>{p.detail[lang]}</p>}
      {p.address?.[lang] && (
        <p>
          {p.address[lang]} {p.landmark?.[lang]}
        </p>
      )}
      {p.lga && (
        <small>
          {p.lga} · {p.latitude.toFixed(5)}, {p.longitude.toFixed(5)}
        </small>
      )}
      {p.launch && <p>{p.launch}</p>}
      <p>
        {p.services.map((k) => serviceNames[k] || t.services[services.indexOf(k)][0]).join(" · ")}
      </p>
      {p.radiusMetres && (
        <p>
          {t.radius} ≈ {p.radiusMetres} m
        </p>
      )}
      {position && (
        <p>
          {t.distance} ≈ {metres(position, p)} m
        </p>
      )}
      <small>
        {t.updated} {p.updated}
      </small>
    </>
  );
  return (
    <div className="coverage">
      <div className="search">
        <label>
          <Search size={19} />
          <input
            aria-label={t.search}
            type="search"
            value={query}
            placeholder={t.search}
            onChange={(e) => {
              search(e.target.value);
              pick(undefined);
            }}
          />
        </label>
        <select
          aria-label={t.filter}
          value={status}
          onChange={(e) => {
            filter(e.target.value);
            pick(undefined);
          }}
        >
          <option value="">{t.all}</option>
          {statuses.map((v, i) => (
            <option key={v} value={v}>
              {t.statuses[i]}
            </option>
          ))}
        </select>
      </div>
      <div className="key">
        {t.statuses.map((v, i) => (
          <span key={v}>
            <i style={{ background: colors[i] }} />
            {v}
          </span>
        ))}
      </div>
      <div
        ref={modal}
        role={full ? "dialog" : "region"}
        aria-modal={full || undefined}
        aria-label={t.map}
        className={"mapbox" + (full ? " expanded" : "")}
      >
        {!open ? (
          <div className="poster">
            <MapPinned size={36} />
            <b>Kano · Nigeria</b>
            <button className="btn" onClick={() => setOpen(true)}>
              {t.open}
            </button>
          </div>
        ) : (
          <>
            <div className="canvas" ref={container} aria-label={t.pan} role="group" />
            {(!ready || error) && (
              <p role="status" className="message">
                {error ? t.mapFail : t.loading}
              </p>
            )}
            <div className="maptools">
              {[Plus, Minus, RotateCcw].map((Icon, i) => (
                <button
                  key={i}
                  aria-label={[...t.zoom, t.reset][i]}
                  onClick={() => {
                    if (!i) map.current?.zoomIn();
                    else if (i === 1) map.current?.zoomOut();
                    else {
                      pick(undefined);
                      map.current?.easeTo({ center: kano, zoom: site.tiles.zoom });
                    }
                  }}
                >
                  <Icon size={19} />
                </button>
              ))}
              <button
                ref={toggle}
                aria-label={full ? t.exit : t.full}
                onClick={() => setFull(!full)}
              >
                {full ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
            <button className="locate" disabled={!ready || notice === t.locating} onClick={locate}>
              <LocateFixed size={18} />
              {t.locate}
            </button>
            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}
            {selected && (
              <div className="panel" role="status">
                <button aria-label={t.close} onClick={() => pick(undefined)}>
                  <X />
                </button>
                {details(selected)}
                {selected.photos?.length ? (
                  <Gallery items={selected.photos} close={t.close} lang={lang} empty="" />
                ) : null}
              </div>
            )}
          </>
        )}
      </div>
      <small>{t.tiles}</small>
      <h3>{t.directory}</h3>
      {!places.length ? (
        <p role="status">{coverage.length ? t.none : t.empty}</p>
      ) : (
        <ul>
          {places.map((p) => (
            <li key={p.id}>
              {details(p)}
              <button
                className="link"
                onClick={() => {
                  setOpen(true);
                  pick(p);
                  modal.current?.scrollIntoView({ block: "center" });
                }}
              >
                {t.mapLink}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
