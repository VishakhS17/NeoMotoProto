import Link from "next/link";
import { Wrench } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1320px] px-4 py-16 md:px-8 md:py-24">
        <EmptyState
          icon={<Wrench />}
          title="This page is still in the workshop"
          body="It is either being built in a later prototype phase or the link is wrong. Head back and keep browsing."
          action={<Link href="/" className={buttonClass("primary", "md")}>Back to home</Link>}
        />
      </div>
    </SiteShell>
  );
}
