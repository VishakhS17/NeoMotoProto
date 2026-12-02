import Link from "next/link";

/** Required label on every page (CLAUDE.md rule 4), plus links to the demo-only tools. */
export function PrototypeNotice() {
  const l = "underline-offset-2 hover:text-ink hover:underline";
  return (
    <p className="border-t border-line bg-sunken px-4 py-2.5 text-center text-xs text-ink-3">
      Design prototype · mock data · not a live store
      <span className="mx-2 hidden sm:inline" aria-hidden>|</span>
      <span className="mt-1 block sm:mt-0 sm:inline">
        Demo tools: <Link href="/admin" className={l}>Admin</Link> · <Link href="/demo/outbox" className={l}>Outbox</Link> · <Link href="/demo/failure-scenarios" className={l}>Failure scenarios</Link>
      </span>
    </p>
  );
}
