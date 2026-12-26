"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { COLOURS, DEFAULT_COLOUR, type ColourId } from "./colour-options";
import { OptionCard, OptionTiles } from "./OptionCard";
import type { BikeScene, HeadlightId, MirrorId, PartId, ProtectionId, SeatId, ViewId, WheelId, WindshieldId } from "./scene";

const HEADLIGHTS: { id: HeadlightId; label: string; note: string }[] = [
  { id: "led", label: "LED", note: "7-inch LED, black rim" },
  { id: "halogen", label: "Halogen", note: "7-inch round, chrome rim" },
];

const SEATS: { id: SeatId; label: string; note: string; picture?: string }[] = [
  { id: "single", label: "Single seat", note: "Ribbed, with a painted hump" },
  { id: "touring", label: "Touring seat", note: "Two-up, red stitching, grippy rider panel" },
];

const MIRRORS: { id: MirrorId; label: string; note: string }[] = [
  { id: "stock", label: "Stock mirrors", note: "Round, on stalks above the bars" },
  { id: "bar-end", label: "Bar-end mirrors", note: "Slim and round, clamped to the bar ends" },
];

const WINDSHIELDS: { id: WindshieldId; label: string; note: string }[] = [
  { id: "none", label: "No windshield", note: "As it leaves the factory" },
  { id: "flyscreen", label: "Flyscreen", note: "Smoked screen with a brushed steel plate" },
];

const PROTECTION: { id: ProtectionId; label: string; note: string }[] = [
  { id: "crash-satin", label: "Crash guard", note: "Bent steel tube on both sides, satin chrome" },
  { id: "crash-black", label: "Crash guard, black", note: "The same guard in black" },
  { id: "crash-chrome", label: "Crash guard, chrome", note: "The same guard, mirror-bright chrome" },
  { id: "sump-guard", label: "Sump guard", note: "Satin aluminium plate under the engine" },
  { id: "sump-black", label: "Sump guard, black", note: "Black plate with drain holes and emblem" },
];

// Made for one colour only: there it takes the place of the ordinary touring seat, and no other colour offers it.
const ANNIVERSARY: ColourId = "120th-anniversary";
const ANNIVERSARY_SEATS: typeof SEATS = [
  { ...SEATS[0], picture: "single-120" },
  { id: "touring", label: "Touring seat, 120th Anniversary", note: "Brown leather, only on this edition", picture: "touring-120" },
];

// All are the same size, so tyres and brakes stay as they are.
const WHEELS: { id: WheelId; label: string; note: string }[] = [
  { id: "spoked", label: 'Stock 18" spokes', note: "18-inch spoked, black rims, stock" },
  { id: "spoked-silver", label: 'Silver 18" spokes', note: "18-inch spoked, brushed silver rims, black hubs" },
  { id: "alloy", label: 'OEM 18" alloys', note: "18-inch seven-spoke alloy, black, OEM" },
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

type CardId = "colour" | "wheels" | "seat" | "headlight" | "parts" | "view" | "mirrors" | "windshield" | "protection" | "lights";
/** How much closer each press goes. None means back to the chosen view. */
const ZOOM = [
  { label: "Zoom in", Icon: Plus, by: 1.6 },
  { label: "Zoom out", Icon: Minus, by: 1 / 1.6 },
  { label: "Reset view", Icon: RotateCcw, by: 0 },
];

const COLOUR_TILES = COLOURS.map(({ id, name }) => ({ id, label: name }));

const chip =
  "font-tech min-h-11 rounded-lg border px-3 text-xs font-semibold tracking-wide transition-colors";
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
  const [mirrors, setMirrors] = useState<MirrorId>("stock");
  const [windshield, setWindshield] = useState<WindshieldId>("none");
  const [protection, setProtection] = useState<ProtectionId[]>([]);
  const [colour, setColour] = useState<ColourId>(DEFAULT_COLOUR);
  // Empty until the visitor picks: until then each colour shows its factory wheels.
  const [wheelPick, setWheelPick] = useState<WheelId | null>(null);
  // One card is open at a time, so the panel stays short.
  const [card, setCard] = useState<CardId | null>("colour");
  const [lit, setLit] = useState(false);
  const [high, setHigh] = useState(false);
  const [indicators, setIndicators] = useState(true);
  const [night, setNight] = useState(false);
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
  const cardProps = (id: CardId) => ({ open: card === id, onToggle: () => setCard(card === id ? null : id) });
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
        Drag to turn the bike. Double-click a part, pinch or use the buttons to get closer. Open a card to change the colour, wheels, seat, mirrors and more.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className={`relative self-start overflow-hidden rounded-xl border border-line transition-colors duration-700 motion-reduce:transition-none lg:sticky lg:top-32 ${night ? "bg-[#07080a]" : "bg-sunken"}`}>
          <div aria-hidden className={`bg-tech-grid absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${night ? "opacity-0" : ""}`} />
          <div
            ref={host}
            data-bike-canvas
            data-status={status}
            role="img"
            aria-label={`3D model of a Royal Enfield Continental GT 650 in ${colourName}`}
            className="relative h-[62vw] max-h-[720px] min-h-[300px] w-full cursor-grab active:cursor-grabbing"
          />
          {ready && (
            <div className="absolute right-3 bottom-3 flex gap-2 md:flex-col" role="group" aria-label="Zoom">
              {ZOOM.map(({ label, Icon, by }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  title={label}
                  className="grid size-11 place-items-center rounded-lg border border-line-strong bg-surface text-ink shadow-sm transition-colors hover:border-ink"
                  onClick={() => (by ? bike.current?.zoom(by) : bike.current?.goTo(view))}
                >
                  <Icon aria-hidden className="size-5" />
                </button>
              ))}
            </div>
          )}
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

        <aside className="space-y-3 [overflow-anchor:none]">
          <OptionCard title="Exterior colours" count={1} {...cardProps("colour")}>
            <OptionTiles
              options={COLOUR_TILES}
              value={colour}
              folder="colour"
              wide
              disabled={!ready}
              onPick={(id) => {
                setColour(id);
                bike.current?.setColour(id);
                bike.current?.setWheels(wheelPick ?? factoryWheels(id));
              }}
            />
          </OptionCard>

          <OptionCard title="Wheels" count={1} {...cardProps("wheels")}>
            <OptionTiles
              options={WHEELS}
              value={wheels}
              folder="wheels"
              extra={wheels === factoryWheels(colour) ? `Standard on ${colourName}` : `Optional on ${colourName}`}
              disabled={!ready}
              onPick={(id) => {
                setWheelPick(id);
                bike.current?.setWheels(id);
                setVisible((v) => ({ ...v, wheels: true }));
                bike.current?.setVisible("wheels", true);
                setView("right");
                bike.current?.goTo("right");
              }}
            />
          </OptionCard>

          <OptionCard title="Seat" count={1} {...cardProps("seat")}>
            <OptionTiles
              options={colour === ANNIVERSARY ? ANNIVERSARY_SEATS : SEATS}
              value={seat}
              folder="seat"
              disabled={!ready}
              onPick={(id) => {
                setSeat(id);
                bike.current?.setSeat(id);
                setView("rear");
                bike.current?.goTo("rear");
              }}
            />
          </OptionCard>

          <OptionCard title="Headlight" count={1} {...cardProps("headlight")}>
            <OptionTiles
              options={HEADLIGHTS}
              value={headlight}
              folder="headlight"
              disabled={!ready}
              onPick={(id) => {
                setHeadlight(id);
                bike.current?.setHeadlight(id);
                setVisible((v) => ({ ...v, headlight: true }));
                bike.current?.setVisible("headlight", true);
                setView("headlight");
                bike.current?.goTo("headlight");
              }}
            />
          </OptionCard>

          <OptionCard title="Mirrors" count={1} {...cardProps("mirrors")}>
            <OptionTiles
              options={MIRRORS}
              value={mirrors}
              folder="mirrors"
              disabled={!ready}
              onPick={(id) => {
                setMirrors(id);
                bike.current?.setMirrors(id);
                setView("hero");
                bike.current?.goTo("hero");
              }}
            />
          </OptionCard>

          <OptionCard title="Windshield" count={windshield === "none" ? 0 : 1} {...cardProps("windshield")}>
            <OptionTiles
              options={WINDSHIELDS}
              value={windshield}
              folder="windshield"
              disabled={!ready}
              onPick={(id) => {
                setWindshield(id);
                bike.current?.setWindshield(id);
                setView("hero");
                bike.current?.goTo("hero");
              }}
            />
          </OptionCard>

          <OptionCard title="Protection" count={protection.length} {...cardProps("protection")}>
            <OptionTiles
              options={PROTECTION}
              value={protection}
              folder="protection"
              extra="One crash guard, one sump guard, or both. Press again to remove."
              disabled={!ready}
              onPick={(id) => {
                // One crash guard and one sump guard fit at a time, so a new finish replaces the old one.
                const others = protection.filter((p) => p !== id && p.split("-")[0] !== id.split("-")[0]);
                const next = protection.includes(id) ? others : [...others, id];
                setProtection(next);
                bike.current?.setProtection(next);
                setView("hero");
                bike.current?.goTo("hero");
              }}
            />
          </OptionCard>

          <OptionCard title="Lights" {...cardProps("lights")}>
            {(
              [
                ["Bike lights", lit, ["Lights off", "Lights on"], setLit, "lit", false],
                ["Headlight beam", high, ["Low beam", "High beam"], setHigh, "high", !lit],
                ["Indicators", indicators, ["Indicators off", "Indicators on"], setIndicators, "indicators", !lit],
                ["Surroundings", night, ["Day", "Night"], setNight, "night", false],
              ] as const
            ).map(([name, value, labels, set, key, idle]) => (
              <div key={name} role="group" aria-label={name} className="mt-4 first:mt-0">
                <p className="font-semibold">{name}</p>
                <div className="mt-2 flex gap-2">
                  {labels.map((label, i) => {
                    const chosen = value === (i === 1);
                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={!ready || idle}
                        aria-pressed={chosen}
                        className={`${chip} flex-1 disabled:opacity-45 ${chosen ? on : off}`}
                        onClick={() => {
                          set(i === 1);
                          bike.current?.setLights({ [key]: i === 1 });
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </OptionCard>

          <OptionCard title="Parts shown" count={PARTS.filter((p) => visible[p.id]).length} {...cardProps("parts")}>
            <ul className="divide-y divide-line border-y border-line">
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
          </OptionCard>

          <OptionCard title="View" {...cardProps("view")}>
            <div className="flex flex-wrap gap-2">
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
          </OptionCard>
        </aside>
      </div>
    </div>
  );
}
