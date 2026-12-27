"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { BikeModel, BikeOptions } from "./bikes/types";
import { options as duke390 } from "./bikes/390-duke/options";
import { options as gt650 } from "./bikes/continental-gt-650/options";
import { OptionCard, OptionTiles } from "./OptionCard";
import type { BikeScene } from "./scene";

type CardId = "colour" | "wheels" | "seat" | "headlight" | "parts" | "view" | "mirrors" | "windshield" | "protection" | "lights" | `add-${string}`;
/** How much closer each press goes. None means back to the chosen view. */
const ZOOM = [
  { label: "Zoom in", Icon: Plus, by: 1.6 },
  { label: "Zoom out", Icon: Minus, by: 1 / 1.6 },
  { label: "Reset view", Icon: RotateCcw, by: 0 },
];

const chip =
  "font-tech min-h-11 rounded-lg border px-3 text-xs font-semibold tracking-wide transition-colors";
const on = "border-ink bg-ink text-white";
const off = "border-line-strong bg-surface text-ink hover:border-ink";

/** The bikes that have a 3D model. The heavy part loads only for the bike that is opened. */
const STUDIOS: Record<string, { options: BikeOptions; load: () => Promise<{ model: BikeModel }> }> = {
  "continental-gt-650": { options: gt650, load: () => import("./bikes/continental-gt-650/model") },
  "390-duke": { options: duke390, load: () => import("./bikes/390-duke/model") },
};

export function BikeStudio({ bikeId, name }: { bikeId: string; name: string }) {
  const { options, load } = STUDIOS[bikeId];
  const { factoryWheels } = options;
  const host = useRef<HTMLDivElement>(null);
  const bike = useRef<BikeScene | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [view, setView] = useState("hero");
  const [headlight, setHeadlight] = useState(options.headlights[0]?.id ?? "");
  const [seat, setSeat] = useState(options.seats(options.defaultColour)[0]?.id ?? "");
  const [mirrors, setMirrors] = useState(options.mirrors[0]?.id ?? "");
  const [windshield, setWindshield] = useState(options.windshields[0]?.id ?? "none");
  const [protection, setProtection] = useState<string[]>([]);
  const [fitted, setFitted] = useState<string[]>([]);
  const [colour, setColour] = useState(options.defaultColour);
  // Empty until the visitor picks: until then each colour shows its factory wheels.
  const [wheelPick, setWheelPick] = useState<string | null>(null);
  // One card is open at a time, so the panel stays short.
  const [card, setCard] = useState<CardId | null>(options.colours.length > 1 ? "colour" : "view");
  const [lit, setLit] = useState(false);
  const [high, setHigh] = useState(false);
  const [brake, setBrake] = useState(false);
  const [indicators, setIndicators] = useState(true);
  const [night, setNight] = useState(false);
  const [apart, setApart] = useState(false);
  const [turning, setTurning] = useState(false);
  const [visible, setVisible] = useState<Record<string, boolean>>(() => Object.fromEntries(options.parts.map((p) => [p.id, true])));

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const abort = new AbortController();
    let made: BikeScene | null = null;
    const start = {
      colour: options.defaultColour,
      seat: options.seats(options.defaultColour)[0]?.id ?? "",
      headlight: options.headlights[0]?.id ?? "",
      mirrors: options.mirrors[0]?.id ?? "",
      wheels: factoryWheels(options.defaultColour),
    };
    Promise.all([import("./scene"), load()])
      .then(([{ createBikeScene }, { model }]) => createBikeScene(model, start, el, (p) => !abort.signal.aborted && setProgress(p), abort.signal))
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
  }, [options, load, factoryWheels]);

  const colourName = options.colours.find((c) => c.id === colour)?.name;
  const ready = status === "ready";
  const wheels = wheelPick ?? factoryWheels(colour);
  const cardProps = (id: CardId) => ({ open: card === id, onToggle: () => setCard(card === id ? null : id) });
  const noteOf = (id: string, note: string) => {
    if (id === "headlight") return options.headlights.find((h) => h.id === headlight)?.note;
    if (id === "wheels") return options.wheels.find((w) => w.id === wheels)?.note;
    return note;
  };

  return (
    <>
      <p className="mt-2 max-w-2xl text-ink-2">
        Drag to turn the bike. Double-click a part, pinch or use the buttons to get closer.{" "}
        {options.preview ? "This is an early preview: colours, options and working lights come next." : "Open a card to change the colour, wheels, seat, mirrors and more."}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className={`relative self-start overflow-hidden rounded-xl border border-line transition-colors duration-700 motion-reduce:transition-none lg:sticky lg:top-32 ${night ? "bg-[#07080a]" : "bg-sunken"}`}>
          <div aria-hidden className={`bg-tech-grid absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${night ? "opacity-0" : ""}`} />
          <div
            ref={host}
            data-bike-canvas
            data-status={status}
            role="img"
            aria-label={`3D model of a ${name} in ${colourName}`}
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
          {options.colours.length > 1 && (
            <OptionCard title="Exterior colours" count={1} {...cardProps("colour")}>
              <OptionTiles
                options={options.colours.map(({ id, name: label }) => ({ id, label }))}
                value={colour}
                pictures={options.pictures}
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
          )}

          {options.wheels.length > 0 && (
            <OptionCard title="Wheels" count={1} {...cardProps("wheels")}>
              <OptionTiles
                options={options.wheels}
                value={wheels}
                pictures={options.pictures}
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
          )}

          {options.seats(colour).length > 0 && (
            <OptionCard title="Seat" count={1} {...cardProps("seat")}>
              <OptionTiles
                options={options.seats(colour)}
                value={seat}
                pictures={options.pictures}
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
          )}

          {options.headlights.length > 0 && (
            <OptionCard title="Headlight" count={1} {...cardProps("headlight")}>
              <OptionTiles
                options={options.headlights}
                value={headlight}
                pictures={options.pictures}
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
          )}

          {options.mirrors.length > 0 && (
            <OptionCard title="Mirrors" count={1} {...cardProps("mirrors")}>
              <OptionTiles
                options={options.mirrors}
                value={mirrors}
                pictures={options.pictures}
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
          )}

          {options.windshields.length > 0 && (
            <OptionCard title="Windshield" count={windshield === "none" ? 0 : 1} {...cardProps("windshield")}>
              <OptionTiles
                options={options.windshields}
                value={windshield}
                pictures={options.pictures}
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
          )}

          {options.protection.length > 0 && (
            <OptionCard title="Protection" count={protection.length} {...cardProps("protection")}>
              <OptionTiles
                options={options.protection}
                value={protection}
                pictures={options.pictures}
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
          )}

          {options.accessories?.map((group) => (
            <OptionCard key={group.id} title={group.title} count={group.items.filter((a) => fitted.includes(a.id)).length} {...cardProps(`add-${group.id}`)}>
              <OptionTiles
                options={group.items}
                value={fitted}
                pictures={options.pictures}
                folder="accessory"
                extra="KTM PowerParts, with KTM part numbers. Press again to remove."
                disabled={!ready}
                onPick={(id) => {
                  const all = options.accessories!.flatMap((g) => g.items);
                  const { slots = [], view: show } = all.find((a) => a.id === id)!;
                  const others = fitted.filter((f) => f !== id && !all.find((a) => a.id === f)?.slots?.some((s) => slots.includes(s)));
                  const next = fitted.includes(id) ? others : [...others, id];
                  setFitted(next);
                  bike.current?.setAccessories(next);
                  setView(show);
                  bike.current?.goTo(show);
                }}
              />
            </OptionCard>
          ))}

          {!options.preview && (
            <OptionCard title="Lights" {...cardProps("lights")}>
              {(
                [
                  ["Bike lights", lit, ["Lights off", "Lights on"], setLit, "lit", false],
                  ["Headlight beam", high, ["Low beam", "High beam"], setHigh, "high", !lit],
                  ["Brake light", brake, ["Riding", "Braking"], setBrake, "brake", !lit],
                  ["Indicators", indicators, ["Indicators off", "Indicators on"], setIndicators, "indicators", !lit],
                  ["Surroundings", night, ["Day", "Night"], setNight, "night", false],
                ] as const
              )
                .filter(([, , , , key]) => key !== "brake" || options.brakeLight)
                .map(([name, value, labels, set, key, idle]) => (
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
                            if (key === "brake" && i === 1) {
                              setView("taillight");
                              bike.current?.goTo("taillight");
                            }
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
          )}

          {options.parts.length > 0 && (
            <OptionCard title="Parts shown" count={options.parts.filter((p) => visible[p.id]).length} {...cardProps("parts")}>
              <ul className="divide-y divide-line border-y border-line">
                {options.parts.map((p) => (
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
          )}

          <OptionCard title="View" {...cardProps("view")}>
            <div className="flex flex-wrap gap-2">
              {options.views.map((v) => (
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
              {options.parts.length === 0 && (
                <button
                  type="button"
                  disabled={!ready}
                  aria-pressed={turning}
                  className={`${chip} ${turning ? on : off}`}
                  onClick={() => {
                    setTurning(!turning);
                    bike.current?.setAutoTurn(!turning);
                  }}
                >
                  Turntable
                </button>
              )}
            </div>
          </OptionCard>
        </aside>
      </div>
    </>
  );
}
