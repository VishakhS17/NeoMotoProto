import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicies, getPolicy } from "@/lib/data";
import { InfoLayout } from "@/components/info/InfoLayout";
import { Badge } from "@/components/ui/Badge";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPolicies()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPolicy((await params).slug);
  return { title: p ? `${p.title} · Neomoto` : "Policy not found · Neomoto" };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = await getPolicy(slug);
  if (!policy) notFound();
  return (
    <InfoLayout
      active={`/policies/${slug}`}
      eyebrow="Policies"
      title={policy.title}
      intro={policy.summary}
      meta={
        <span className="flex flex-wrap items-center gap-2">
          Last updated {new Date(policy.updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          <Badge tone="demo">Draft for Neomoto&apos;s review</Badge>
        </span>
      }
    >
      <div className="grid gap-8 xl:grid-cols-[1fr_14rem]">
        <div className="max-w-3xl space-y-8">
          {policy.sections.map((s, i) => (
            <section key={s.heading} id={`s${i + 1}`} className="scroll-mt-32">
              <h2 className="text-xl font-semibold md:text-[1.375rem]">{s.heading}</h2>
              <div className="mt-2 space-y-3 leading-relaxed text-ink-2">
                {s.body.map((b) => <p key={b}>{b}</p>)}
              </div>
            </section>
          ))}
          <p className="rounded-lg border border-line bg-surface p-4 text-sm text-ink-2">
            Questions about this policy? Email <a href="mailto:info@neomoto.in" className="font-semibold text-brand hover:underline">info@neomoto.in</a> or use the{" "}
            <Link href="/contact" className="font-semibold text-brand hover:underline">contact page</Link>.
          </p>
        </div>
        <nav aria-label="On this page" className="hidden xl:block">
          <div className="sticky top-32 border-l border-line pl-4 text-sm">
            <p className="eyebrow !text-ink-3">On this page</p>
            <ul className="mt-2 space-y-1.5">
              {policy.sections.map((s, i) => <li key={s.heading}><a href={`#s${i + 1}`} className="text-ink-2 hover:text-brand">{s.heading}</a></li>)}
            </ul>
          </div>
        </nav>
      </div>
    </InfoLayout>
  );
}
