"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Expand, ZoomIn, ZoomOut } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Brackets } from "@/components/ui/Brackets";
import { cn } from "@/lib/format";

/** S4 gallery: hover-lens zoom on desktop, swipe on mobile, full-screen viewer with 2.5× zoom and pan. */
export function Gallery({ images, name, badges }: { images: string[]; name: string; badges?: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const [viewer, setViewer] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const svg = (s: string) => s.endsWith(".svg");

  const go = (n: number) => {
    setI(n);
    const el = track.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse md:gap-4">
      <div className="relative min-w-0 flex-1">
        {/* Desktop: one frame with lens zoom */}
        <div
          className="relative hidden aspect-square cursor-zoom-in overflow-hidden rounded-xl border border-line bg-surface md:block"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setLens(null)}
          onClick={() => setViewer(true)}
        >
          <Image
            src={images[i]}
            unoptimized={svg(images[i])}
            alt={`${name}, image ${i + 1} of ${images.length}`}
            fill
            priority
            sizes="(min-width:1280px) 600px, 50vw"
            className="object-contain p-8 mix-blend-multiply transition-transform duration-300 ease-brand"
            style={lens ? { transform: "scale(2)", transformOrigin: `${lens.x}% ${lens.y}%` } : undefined}
          />
          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-surface/90 px-2.5 py-1.5 text-xs font-semibold text-ink-2 shadow-sm">
            <ZoomIn className="size-3.5" /> {lens ? "Click for full screen" : "Hover to zoom"}
          </span>
          <Brackets inset={12} />
        </div>

        {/* Mobile: swipe track */}
        <div className="relative md:hidden">
        <Brackets inset={10} />
        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-xl border border-line bg-surface"
          onScroll={(e) => {
            const el = e.currentTarget;
            const n = Math.round(el.scrollLeft / el.clientWidth);
            if (n !== i) setI(n);
          }}
        >
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => setViewer(true)} className="relative aspect-square w-full shrink-0 snap-center" aria-label={`Open image ${n + 1} full screen`}>
              <Image src={src} unoptimized={svg(src)} alt={`${name}, image ${n + 1}`} fill priority={n === 0} sizes="100vw" className="object-contain p-6 mix-blend-multiply" />
            </button>
          ))}
        </div>
        </div>
        {images.length > 1 && (
          <div className="mt-2 flex justify-center gap-1.5 md:hidden" aria-hidden>
            {images.map((_, n) => <span key={n} className={cn("h-1.5 rounded-full transition-all", n === i ? "w-5 bg-brand-signal" : "w-1.5 bg-line-strong")} />)}
          </div>
        )}
        <div className="pointer-events-none absolute left-6 top-6 flex flex-col items-start gap-1">{badges}</div>
        <button type="button" onClick={() => setViewer(true)} aria-label="View images full screen" className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-surface/90 text-ink shadow-sm hover:text-brand">
          <Expand className="size-[18px]" />
        </button>
      </div>

      {images.length > 1 && (
        <div className="hidden gap-2 md:flex md:w-20 md:flex-col" role="tablist" aria-label="Product images">
          {images.map((src, n) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`Show image ${n + 1}`}
              onClick={() => go(n)}
              onMouseEnter={() => setI(n)}
              className={cn("relative aspect-square w-20 overflow-hidden rounded-md border-2 bg-surface", n === i ? "border-brand-signal" : "border-line hover:border-line-strong")}
            >
              <Image src={src} unoptimized={svg(src)} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}

      {viewer && <Viewer images={images} start={i} name={name} onClose={() => setViewer(false)} />}
    </div>
  );
}

function Viewer({ images, start, name, onClose }: { images: string[]; start: number; name: string; onClose: () => void }) {
  const [n, setN] = useState(start);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  return (
    <Modal open onClose={onClose} title={`${name} · ${n + 1} / ${images.length}`} size="xl">
      <div
        className={cn("relative aspect-square max-h-[70vh] w-full overflow-hidden rounded-lg bg-surface sm:aspect-[4/3]", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          setZoom((z) => !z);
        }}
        onMouseMove={(e) => {
          if (!zoom) return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <Image
          src={images[n]}
          unoptimized={images[n].endsWith(".svg")}
          alt={`${name}, image ${n + 1}`}
          fill
          sizes="90vw"
          className="object-contain p-4 transition-transform duration-300"
          style={{ transform: zoom ? "scale(2.5)" : "none", transformOrigin: origin }}
        />
        <Badge tone="neutral" className="pointer-events-none absolute bottom-3 left-3 !normal-case">
          {zoom ? <ZoomOut className="size-3.5" /> : <ZoomIn className="size-3.5" />} {zoom ? "Tap to zoom out" : "Tap to zoom 2.5×"}
        </Badge>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {images.map((src, k) => (
            <button key={src} type="button" onClick={() => { setN(k); setZoom(false); }} aria-label={`Image ${k + 1}`} aria-pressed={k === n} className={cn("relative size-16 overflow-hidden rounded-md border-2 bg-surface", k === n ? "border-brand-signal" : "border-line")}>
              <Image src={src} unoptimized={src.endsWith(".svg")} alt="" fill sizes="64px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
