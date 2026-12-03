import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { PrototypeNotice } from "@/components/layout/PrototypeNotice";
import { AccessCodeInput } from "./AccessCodeInput";

export const metadata = { title: "Prototype access" };

export default async function AccessPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/" } = await searchParams;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="relative flex flex-1 items-center px-4 py-12 md:py-20">
        <div aria-hidden className="bg-tech-grid absolute inset-0" />
        <div className="clip-slash relative isolate mx-auto w-full max-w-[34rem] overflow-hidden rounded-xl bg-ink px-6 py-9 text-white sm:px-10 sm:py-12">
          <div aria-hidden className="bg-tech-grid-dark absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-brand-signal/20 blur-[80px]" />
          <div aria-hidden className="absolute right-16 top-0 -z-10 hidden h-[42%] w-3 origin-top -skew-x-[12deg] bg-brand-signal sm:block" />
          <div aria-hidden className="absolute right-[5.25rem] top-0 -z-10 hidden h-[30%] w-[3px] origin-top -skew-x-[12deg] bg-brand-signal/50 sm:block" />
          <Logo inverse className="text-[1.75rem]" />
          <p className="eyebrow mt-9 !text-brand-signal">{"// "}Neomoto design build</p>
          <h1 className="display mt-3 text-[1.5rem] leading-[1.1] sm:text-[2rem]">
            <span className="block">Prototype</span>
            <span className="block">access</span>
          </h1>
          <p className="mt-4 max-w-sm text-white/75">Enter the access code you were given to view the Neomoto store design prototype.</p>
          <form action={safeNext} method="get" className="mt-7 space-y-3">
            <label htmlFor="code" className="eyebrow block !text-white/75">Access code</label>
            <AccessCodeInput />
            <button className={buttonClass("primary", "lg", "w-full")}>Continue</button>
          </form>
        </div>
      </main>
      <PrototypeNotice />
    </div>
  );
}
