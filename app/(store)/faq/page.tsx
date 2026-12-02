import type { Metadata } from "next";
import Link from "next/link";
import { getFaq } from "@/lib/data";
import { InfoLayout } from "@/components/info/InfoLayout";
import { Accordion } from "@/components/ui/Accordion";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "FAQ · Neomoto" };

export default async function FaqPage() {
  const faq = await getFaq();
  return (
    <InfoLayout active="/faq" eyebrow="Help" title="Frequently asked questions" intro="Quick answers on delivery, fitment, payments and returns. Can't find yours? We reply on WhatsApp, Monday to Saturday.">
      <div className="max-w-3xl space-y-10">
        {faq.map((t) => (
          <section key={t.topic}>
            <h2 className="mb-2 text-xl font-semibold">{t.topic}</h2>
            <Accordion items={t.items.map((i) => ({ title: i.q, content: <p className="leading-relaxed">{i.a}</p> }))} />
          </section>
        ))}
        <div className="flex flex-col items-start gap-3 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Still stuck?</p>
            <p className="text-sm text-ink-2">Pick a topic and we&apos;ll open WhatsApp with your question ready to send.</p>
          </div>
          <Link href="/contact" className={buttonClass("primary", "md")}>Contact us</Link>
        </div>
      </div>
    </InfoLayout>
  );
}
