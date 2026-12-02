"use client";
import { useState } from "react";
import { HelpCircle, Package, Store, Wrench, MessageCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFloat";
import { cn } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  fitment: HelpCircle,
  order: Package,
  wholesale: Store,
  install: Wrench,
  other: MessageCircle,
};

/** S5: pick a topic and WhatsApp opens with that message prefilled (wa.me click-to-chat, no Business API). */
export function ContactTopics({ number, topics }: { number: string; topics: { id: string; label: string; message: string }[] }) {
  const [topic, setTopic] = useState(topics[0].id);
  const [extra, setExtra] = useState("");
  const t = topics.find((x) => x.id === topic) ?? topics[0];
  const hint: Record<string, string> = {
    fitment: "Your bike, model year and the part you're looking at",
    order: "Your order number, e.g. NM-10234",
    wholesale: "Workshop name, city and GSTIN",
    install: "Preferred date and the parts to fit",
    other: "How can we help?",
  };
  const text = `${t.message}${extra.trim() ? ` ${extra.trim()}` : ""}`;

  return (
    <div className="rounded-xl border border-line bg-surface p-5 md:p-6">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><WhatsAppIcon className="size-6 text-whatsapp" /> Message us on WhatsApp</h2>
      <p className="mt-1 text-sm text-ink-2">Choose a topic. WhatsApp opens with your message ready; nothing is sent until you press send.</p>
      <div role="radiogroup" aria-label="Topic" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {topics.map((x) => {
          const I = ICONS[x.id] ?? MessageCircle;
          const on = x.id === topic;
          return (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setTopic(x.id)}
              className={cn("flex items-center gap-2 rounded-md border px-3 py-2.5 text-left text-sm transition-colors", on ? "border-brand bg-brand-tint font-semibold text-brand-strong" : "border-line-strong hover:border-ink")}
            >
              <I className="size-4 shrink-0" /> {x.label}
            </button>
          );
        })}
      </div>
      <label className="mt-4 block text-sm font-semibold">
        Add details <span className="font-normal text-ink-3">(optional)</span>
        <textarea value={extra} onChange={(e) => setExtra(e.target.value)} rows={3} placeholder={hint[t.id] ?? ""} className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[0.9375rem] font-normal" />
      </label>
      <div className="mt-3 rounded-md bg-sunken px-3 py-2.5 text-sm">
        <p className="eyebrow !text-ink-3">Preview</p>
        <p className="mt-1 text-ink">{text}</p>
      </div>
      <a
        href={waLink(number, text)}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="wa-contact"
        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-whatsapp px-6 font-semibold text-white hover:brightness-95 sm:w-auto"
      >
        <WhatsAppIcon className="size-5" /> Open WhatsApp
      </a>
    </div>
  );
}
