import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { PrototypeNotice } from "@/components/layout/PrototypeNotice";

export const metadata = { title: "Prototype access" };

export default async function AccessPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/" } = await searchParams;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 items-center px-4 py-16">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="text-2xl" />
          <h1 className="mt-8 text-2xl font-bold">Prototype access</h1>
          <p className="mt-2 text-ink-2">Enter the access code you were given to view the Neomoto store design prototype.</p>
          <form action={safeNext} method="get" className="mt-6 space-y-3">
            <label htmlFor="code" className="block text-sm font-semibold">Access code</label>
            <input id="code" name="code" required autoComplete="off" className="h-11 w-full rounded-md border border-line-strong bg-surface px-3" />
            <button className={buttonClass("primary", "md", "w-full")}>Continue</button>
          </form>
        </div>
      </main>
      <PrototypeNotice />
    </div>
  );
}
