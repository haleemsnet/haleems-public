import { useEffect, useState, useRef } from "react";
import { set, type ObjectInputProps } from "sanity";
import type { Map, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const endpoint = process.env.SANITY_STUDIO_GEOCODER_URL;
export function LocationInput(
  props: ObjectInputProps<{ _type: string; lat?: number; lng?: number }>,
) {
  const { value, onChange, readOnly } = props;
  const host = useRef<HTMLDivElement>(null),
    map = useRef<Map | null>(null),
    pin = useRef<Marker | null>(null);
  const [show, toggle] = useState(false),
    [error, note] = useState(""),
    [search, edit] = useState(""),
    [busy, wait] = useState(false);
  const lat = value?.lat,
    lng = value?.lng;
  useEffect(() => {
    if (!show || !host.current) return;
    let stopped = false;
    import("maplibre-gl")
      .then((gl) => {
        if (stopped || !host.current) return;
        const m = (map.current = new gl.Map({
          container: host.current,
          style: "https://tiles.openfreemap.org/styles/liberty",
          center: [8.52, 12],
          zoom: 10,
        }));
        const marker = (pin.current = new gl.Marker({ draggable: !readOnly }));
        function place({ lat, lng }: { lat: number; lng: number }) {
          if (!readOnly) onChange(set({ _type: "geopoint", lat, lng }));
        }
        marker.on("dragend", () => place(marker.getLngLat()));
        m.on("click", (e) => place(e.lngLat.wrap()));
        m.on("error", () => note("Map unavailable. Use the coordinate fields."));
        m.on("load", () => toggleReady(true));
      })
      .catch(() => note("Use manual coordinates."));
    return () => {
      stopped = true;
      map.current?.remove();
      map.current = null;
      pin.current = null;
    };
  }, [show, onChange, readOnly]);
  const [ready, toggleReady] = useState(false);
  useEffect(() => {
    if (!ready || !map.current || !pin.current) return;
    if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      pin.current.remove();
      return;
    }
    pin.current.setLngLat([lng, lat]).addTo(map.current);
    map.current.easeTo({ center: [lng, lat] });
  }, [lat, lng, ready]);
  async function find() {
    if (!endpoint || busy || !search.trim()) return;
    wait(true);
    note("");
    try {
      const url = new URL(endpoint);
      if (url.protocol !== "https:") throw Error();
      url.searchParams.set("q", search.trim());
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "1");
      const res = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(8000) });
      const [item] = await res.json();
      const x = Number(item?.lon),
        y = Number(item?.lat);
      if (!Number.isFinite(x + y) || Math.abs(x) > 180 || Math.abs(y) > 90) throw Error();
      map.current?.flyTo({ center: [x, y], zoom: 16 });
      note("Click the public location to confirm the pin.");
    } catch {
      note("No result. Select a point or type the coordinates.");
    } finally {
      setTimeout(() => wait(false), 2000);
    }
  }
  return (
    <div>
      {props.renderDefault(props)}
      <button
        type="button"
        onClick={() => {
          toggleReady(false);
          toggle(!show);
        }}
      >
        {show ? "Close map" : "Choose on map"}
      </button>
      {show && (
        <>
          {endpoint && !readOnly && (
            <div>
              <input
                placeholder="Public landmark"
                value={search}
                onChange={(e) => edit(e.target.value)}
              />
              <button type="button" disabled={busy} onClick={find}>
                Search
              </button>
            </div>
          )}
          <div ref={host} style={{ height: 320 }} />
          <small role="status">{error}</small>
        </>
      )}
    </div>
  );
}
