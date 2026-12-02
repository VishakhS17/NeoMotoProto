import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Headphones, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/data";
import { InfoLayout } from "@/components/info/InfoLayout";
import { ContactTopics } from "@/components/info/ContactTopics";

export const metadata: Metadata = { title: "Contact · Neomoto" };

export default async function ContactPage() {
  const settings = await getSettings();
  const s = settings.store;
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || settings.whatsapp.number;
  const cards = [
    { icon: Phone, label: "Sales", value: s.salesPhone, href: `tel:${s.salesPhone.replace(/\s/g, "")}`, note: "New orders, fitment advice, EMI" },
    { icon: Headphones, label: "Support", value: s.supportPhone, href: `tel:${s.supportPhone.replace(/\s/g, "")}`, note: "Existing orders, delivery, replacements" },
    { icon: Mail, label: "Email", value: s.email, href: `mailto:${s.email}`, note: "Replies within one business day" },
    { icon: Clock, label: "Hours", value: s.hours, note: "Closed Sundays and public holidays" },
    { icon: MapPin, label: "Workshop", value: s.address, note: "Fittings by appointment. Book on WhatsApp." },
  ];
  return (
    <InfoLayout active="/contact" eyebrow="Talk to the workshop" title="Contact us" intro="Real riders answer. Ask about fitment before you buy, check on an order, or book an installation in Bengaluru.">
      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <ContactTopics number={number} topics={settings.whatsapp.contactTopics} />
        <ul className="grid content-start gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {cards.map(({ icon: I, label, value, href, note }) => (
            <li key={label} className="flex gap-3 rounded-lg border border-line bg-surface p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-tint text-brand"><I className="size-5" /></span>
              <span className="min-w-0">
                <span className="eyebrow !text-ink-3">{label}</span>
                {href ? (
                  <a href={href} className="nums block break-words font-semibold text-ink hover:text-brand">{value}</a>
                ) : (
                  <span className="block font-semibold text-ink">{value}</span>
                )}
                <span className="block text-sm text-ink-3">{note}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-6 text-sm text-ink-2">
        Looking for quick answers? Read the <Link href="/faq" className="font-semibold text-brand hover:underline">FAQ</Link> or the{" "}
        <Link href="/policies/shipping" className="font-semibold text-brand hover:underline">shipping policy</Link>. Trade enquiries can also use the{" "}
        <Link href="/wholesale" className="font-semibold text-brand hover:underline">wholesale page</Link>.
      </p>
    </InfoLayout>
  );
}
