import { getShellData } from "@/lib/shell";
import { AnnouncementBar } from "./AnnouncementBar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "./WhatsAppFloat";
import { CartDrawer } from "./CartDrawer";

/** Storefront chrome: announcement bar, sticky header, footer (with prototype notice), cart drawer, WhatsApp button. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const data = await getShellData();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <AnnouncementBar data={data} />
      <Header data={data} />
      <main id="main" className="flex-1">{children}</main>
      <Footer data={data} />
      <CartDrawer freeShippingInr={data.freeShippingInr} />
      <WhatsAppFloat number={data.whatsappNumber} />
    </div>
  );
}
