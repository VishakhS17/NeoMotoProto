"use client";

import { useEffect, useRef, useState } from "react";
import { COLOURS, DEFAULT_COLOUR, type ColourId } from "./colour-options";
import type { BikeScene, HeadlightId, PartId, SeatId, ViewId, WheelId } from "./scene";

const HEADLIGHTS: { id: HeadlightId; label: string; note: string }[] = [
  { id: "led", label: "LED", note: "7-inch LED, black rim" },
  { id: "halogen", label: "Halogen", note: "7-inch round, chrome rim" },
];

const SEATS: { id: SeatId; label: string }[] = [
  { id: "single", label: "Single seat" },
  { id: "bench", label: "Bench seat" },
];

// Both are the same size, so tyres and brakes stay as they are.
const WHEELS: { id: WheelId; label: string; note: string }[] = [
  { id: "spoked", label: 'Stock 18" spokes', note: "18-inch spoked, stock" },
  { id: "alloy", label: 'OEM 18" alloys', note: "18-inch seven-spoke alloy, OEM" },
];
const factoryWheels = (id: ColourId): WheelId => (COLOURS.find((c) => c.id === id)?.alloy ? "alloy" : "spoked");

const PARTS: { id: PartId; label: string; note: string }[] = [
  { id: "headlight", label: "Headlight", note: "" },
  { id: "silencers", label: "Silencers", note: "Twin upswept, stock" },
  { id: "headers", label: "Header pipes", note: "Left and right, stock" },
  { id: "wheels", label: "Wheels", note: "" },
];

const VIEWS: { id: ViewId; label: string }[] = [
  { id: "hero", label: "Three-quarter" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "cockpit", label: "Dials" },
  { id: "headlight", label: "Headlight" },
  { id: "wheel", label: "Front wheel" },
  { id: "exhaust", label: "Exhaust" },
];

const chip =
  "font-tech min-h-11 border px-3 text-xs font-semibold tracking-wide transition-colors";
const on = "border-ink bg-ink text-white";
const off = "border-line-strong bg-surface text-ink hover:border-ink";

export function BikeStudio() {
  const host = useRef<HTMLDivElement>(null);
  const bike = useRef<BikeScene | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [view, setView] = useState<ViewId>("hero");
  const [headlight, setHeadlight] = useState<HeadlightId>("led");
  const [seat, setSeat] = useState<SeatId>("single");
  const [colour, setColour] = useState<ColourId>(DEFAULT_COLOUR);
  // Empty until the visitor picks: until then each colour shows its factory wheels.
  const [wheelPick, setWheelPick] = useState<WheelId | null>(null);
  const [apart, setApart] = useState(false);
  const [turning, setTurning] = useState(false);
  const [visible, setVisible] = useState<Record<PartId, boolean>>({
    headlight: true,
    silencers: true,
    headers: true,
    wheels: true,
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const abort = new AbortController();
    let made: BikeScene | null = null;
    import("./scene")
      .then(({ createBikeScene }) => createBikeScene(el, (p) => !abort.signal.aborted && setProgress(p), abort.signal))
      .then((s) => {
        if (!s) return;
        if (abort.signal.aborted) return s.dispose();
        made = s;
        bike.current = s;
        setStatus("ready");
      })
      .catch(() => !abort.signal.aborted && setStatus("error"));
    return () => {
      abort.abort();
      made?.dispose();
      bike.current = null;
    };
  }, []);

  const colourName = COLOURS.find((c) => c.id === colour)?.name;
  const ready = status === "ready";
  const wheels = wheelPick ?? factoryWheels(colour);
  const noteOf = (id: PartId, note: string) => {
    if (id === "headlight") return HEADLIGHTS.find((h) => h.id === headlight)?.note;
    if (id === "wheels") return WHEELS.find((w) => w.id === wheels)?.note;
    return note;
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 md:px-6 lg:px-8">
      <p className="eyebrow">Configurator</p>
      <h1 className="mt-2 text-2xl sm:text-3xl">Continental GT 650</h1>
      <p className="mt-2 max-w-2xl text-ink-2">
        Drag to turn the bike. The headlight, exhaust and wheels are separate parts. Pick a colour, a seat, a headlight and wheels.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="relative self-start overflow-hidden border border-line bg-sunken lg:sticky lg:top-32">
          <div aria-hidden className="bg-tech-grid absolute inset-0" />
          <div
            ref={host}
            data-bike-canvas
            data-status={status}
            role="img"
            aria-label={`3D model of a Royal Enfield Continental GT 650 in ${colourName}`}
            className="relative h-[62vw] max-h-[720px] min-h-[300px] w-full cursor-grab active:cursor-grabbing"
          />
          {!ready && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center" role="status">
              {status === "error" ? (
                <p className="max-w-sm text-ink-2">
                  The 3D model could not load. Reload the page, or try a browser with WebGL turned on.
                </p>
              ) : (
                <div className="w-56">
                  <p className="font-tech text-xs font-semibold">Loading model {Math.round(progress * 100)}%</p>
                  <div className="mt-3 h-1 bg-line-strong">
                    <div className="h-full bg-brand-signal" style={{ width: `${progress * 100}%` }} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <section>
            <h2 className="text-base">Colour</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={colour === c.id}
                  className={`${chip} flex items-center gap-2 !px-2 text-left leading-tight !tracking-normal ${colour === c.id ? on : off}`}
                  onClick={() => {
                    setColour(c.id);
                    bike.current?.setColour(c.id);
                    bike.current?.setWheels(wheelPick ?? factoryWheels(c.id));
                  }}
                >
                  <span aria-hidden className="size-6 shrink-0 border border-line-strong" style={{ background: c.swatch }} />
                  {c.name}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-base">Seat</h2>
            <div className="mt-3 flex gap-2">
              {SEATS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={seat === s.id}
                  className={`${chip} flex-1 ${seat === s.id ? on : off}`}
                  onClick={() => {
                    setSeat(s.id);
                    bike.current?.setSeat(s.id);
                    setView("rear");
                    bike.current?.goTo("rear");
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-base">Headlight</h2>
            <div className="mt-3 flex gap-2">
              {HEADLIGHTS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={headlight === h.id}
                  className={`${chip} flex-1 ${headlight === h.id ? on : off}`}
                  onClick={() => {
                    setHeadlight(h.id);
                    bike.current?.setHeadlight(h.id);
                    setVisible((v) => ({ ...v, headlight: true }));
                    bike.current?.setVisible("headlight", true);
                    setView("headlight");
                    bike.current?.goTo("headlight");
                  }}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-base">Wheels</h2>
            <div className="mt-3 flex gap-2">
              {WHEELS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={wheels === w.id}
                  className={`${chip} flex-1 ${wheels === w.id ? on : off}`}
                  onClick={() => {
                    setWheelPick(w.id);
                    bike.current?.setWheels(w.id);
                    setVisible((v) => ({ ...v, wheels: true }));
                    bike.current?.setVisible("wheels", true);
                    setView("right");
                    bike.current?.goTo("right");
                  }}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-base">Parts</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {PARTS.map((p) => (
                <li key={p.id}>
                  <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 py-2">
                    <span>
                      <span className="block font-semibold">{p.label}</span>
                      <span className="block text-sm text-ink-3">{noteOf(p.id, p.note)}</span>
                    </span>
                    <input
                      type="checkbox"
                      className="size-5 accent-brand"
                      disabled={!ready}
                      checked={visible[p.id]}
                      onChange={(e) => {
                        const show = e.target.checked;
                        setVisible((v) => ({ ...v, [p.id]: show }));
                        bike.current?.setVisible(p.id, show);
                      }}
                    />
                  </label>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={!ready}
                aria-pressed={apart}
                className={`${chip} flex-1 ${apart ? on : off}`}
                onClick={() => {
                  setApart(!apart);
                  bike.current?.setApart(apart ? 0 : 1);
                }}
              >
                Pull apart
              </button>
              <button
                type="button"
                disabled={!ready}
                aria-pressed={turning}
                className={`${chip} flex-1 ${turning ? on : off}`}
                onClick={() => {
                  setTurning(!turning);
                  bike.current?.setAutoTurn(!turning);
                }}
              >
                Turntable
              </button>
            </div>
          </section>

          <section>
            <h2 className="text-base">View</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={view === v.id}
                  className={`${chip} ${view === v.id ? on : off}`}
                  onClick={() => {
                    setView(v.id);
                    bike.current?.goTo(v.id);
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
