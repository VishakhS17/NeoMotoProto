import type { Metadata, Viewport } from "next";
import { Orbitron, Archivo } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { getCountries, getCurrencies } from "@/lib/data";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";
import { ShopProvider } from "@/components/providers/ShopProvider";
import { CommerceProvider } from "@/components/providers/CommerceProvider";
import { getCommerceConfig } from "@/lib/commerce";
import { ToastProvider } from "@/components/ui/Toast";

// Display: Xirod (Typodermic, CC0), Latin subset made from app/fonts/Xirod.otf. One weight only.
const xirod = localFont({ src: "./fonts/xirod.woff2", variable: "--font-xirod", weight: "400", style: "normal", display: "swap", adjustFontFallback: "Arial" });
// Tech UI: Orbitron (SIL OFL 1.1), variable, one file for every weight.
const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Neomoto · Performance motorcycle accessories and parts", template: "%s · Neomoto" },
  description: "Design prototype of the new Neomoto store. Mock data, not a live store.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = { themeColor: "#faf8f5", colorScheme: "light" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [currencies, countries, commerce] = await Promise.all([getCurrencies(), getCountries(), getCommerceConfig()]);
  return (
    <html lang="en-IN" className={`${xirod.variable} ${orbitron.variable} ${archivo.variable}`}>
      <body className="min-h-dvh">
        <CurrencyProvider currencies={currencies} countries={countries}>
          <CommerceProvider config={commerce}>
            <ShopProvider>
              <ToastProvider>{children}</ToastProvider>
            </ShopProvider>
          </CommerceProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
