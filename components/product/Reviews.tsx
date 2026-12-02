"use client";
import { useState } from "react";
import { BadgeCheck, MessageSquarePlus, Star } from "lucide-react";
import type { Review } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/format";
import { localReviewStore } from "@/lib/demo-stores";

const PAGE = 4;

function Stars({ n, size = "size-4" }: { n: number; size?: string }) {
  return (
    <span className="flex" role="img" aria-label={`${Math.round(n * 10) / 10} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => <Star key={i} aria-hidden className={cn(size, i < Math.round(n) ? "fill-brand-signal text-brand-signal" : "text-line-strong")} />)}
    </span>
  );
}

/** S4 reviews: summary with distribution, star filter, sort, load more, and write-a-review (held for moderation). */
export function Reviews({ slug, productName, reviews }: { slug: string; productName: string; reviews: Review[] }) {
  const mine = localReviewStore.useValue().filter((r) => r.slug === slug);
  const [star, setStar] = useState<number | null>(null);
  const [sort, setSort] = useState<"new" | "high" | "low">("new");
  const [shown, setShown] = useState(PAGE);
  const [writing, setWriting] = useState(false);

  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: reviews.filter((r) => r.rating === s).length }));
  const list = reviews
    .filter((r) => star == null || r.rating === star)
    .sort((a, b) => (sort === "new" ? b.date.localeCompare(a.date) : sort === "high" ? b.rating - a.rating : a.rating - b.rating));

  return (
    <section id="reviews" className="scroll-mt-32" aria-labelledby="rev-h">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 id="rev-h" className="flex items-center gap-3 text-2xl font-bold md:text-[1.875rem]">
          <span aria-hidden className="inline-block h-6 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal md:h-7" />
          Rider reviews
        </h2>
        <Button variant="secondary" size="sm" onClick={() => setWriting(true)}><MessageSquarePlus className="size-4" /> Write a review</Button>
      </div>

      {mine.length > 0 && (
        <ul className="mb-4 space-y-3">
          {mine.map((r) => (
            <li key={r.id} className="rounded-lg border border-info/30 bg-info-tint/40 p-4 md:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Stars n={r.rating} />
                <Badge tone="info">Awaiting moderation</Badge>
              </div>
              <p className="mt-2 font-semibold text-ink">{r.title}</p>
              <p className="mt-1 text-ink-2">{r.body}</p>
              <p className="mt-2 text-xs text-ink-3">{r.author} · only you can see this until the team approves it</p>
            </li>
          ))}
        </ul>
      )}

      {reviews.length === 0 ? (
        <EmptyState
          icon={<Star />}
          title="No reviews yet"
          body={`Fitted the ${productName}? Tell other riders how it rides.`}
          action={<Button onClick={() => setWriting(true)}>Be the first to review</Button>}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[17rem_1fr] lg:gap-8">
          <div className="nums h-fit rounded-lg border border-line bg-surface p-5">
            <p className="flex items-end gap-2">
              <span className="font-display text-[3rem] font-bold leading-none">{avg.toFixed(1)}</span>
              <span className="pb-1.5 text-sm text-ink-3">out of 5</span>
            </p>
            <div className="mt-2"><Stars n={avg} /></div>
            <p className="mt-1 text-sm text-ink-2">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
            <ul className="mt-4 space-y-1" aria-label="Filter by rating">
              {dist.map(({ s, n }) => (
                <li key={s}>
                  <button
                    type="button"
                    disabled={!n}
                    aria-pressed={star === s}
                    onClick={() => { setStar(star === s ? null : s); setShown(PAGE); }}
                    className={cn("flex w-full items-center gap-2.5 rounded px-1 py-1 text-xs text-ink-2 hover:bg-sunken disabled:opacity-50", star === s && "bg-brand-tint")}
                  >
                    <span className="w-6 shrink-0 text-left">{s}★</span>
                    <span className="relative h-2 flex-1 overflow-hidden rounded-sm bg-sunken">
                      <span className="absolute inset-y-0 left-0 -skew-x-[12deg] bg-brand-signal" style={{ width: `${(n / reviews.length) * 100}%` }} />
                    </span>
                    <span className="w-5 shrink-0 text-right">{n}</span>
                  </button>
                </li>
              ))}
            </ul>
            {star != null && <button type="button" onClick={() => setStar(null)} className="mt-2 text-xs font-semibold text-brand hover:underline">Show all ratings</button>}
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-3 text-sm">
              <p className="nums text-ink-2">{list.length} {star ? `${star}-star ` : ""}{list.length === 1 ? "review" : "reviews"}</p>
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort reviews" className="h-9 rounded-md border border-line-strong bg-surface px-2 text-sm font-semibold">
                <option value="new">Newest</option>
                <option value="high">Highest rated</option>
                <option value="low">Lowest rated</option>
              </select>
            </div>
            <ul className="divide-y divide-line">
              {list.slice(0, shown).map((r) => (
                <li key={r.id} className="py-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars n={r.rating} />
                    <p className="font-semibold text-ink">{r.title}</p>
                  </div>
                  <p className="mt-1.5 text-ink-2">{r.body}</p>
                  <p className="nums mt-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
                    <span className="font-semibold text-ink-2">{r.author}</span>
                    {r.verified && <span className="inline-flex items-center gap-1 text-success"><BadgeCheck className="size-3.5" />Verified buyer</span>}
                    <span>· {new Date(r.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </p>
                </li>
              ))}
            </ul>
            {shown < list.length && (
              <Button variant="secondary" size="sm" onClick={() => setShown((s) => s + PAGE)} className="mt-2">Show more reviews</Button>
            )}
            <p className="mt-4 text-xs text-ink-3">Demo reviews for the prototype. Real reviews will replace them.</p>
          </div>
        </div>
      )}

      {writing && <WriteReview slug={slug} productName={productName} onClose={() => setWriting(false)} />}
    </section>
  );
}

function WriteReview({ slug, productName, onClose }: { slug: string; productName: string; onClose: () => void }) {
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!rating) x.rating = "Choose a star rating.";
    if (title.trim().length < 3) x.title = "Add a short headline.";
    if (body.trim().length < 20) x.body = `Tell riders a bit more (at least 20 characters, ${20 - body.trim().length} to go).`;
    if (!author.trim()) x.author = "Add your name as it should appear.";
    setErr(x);
    if (Object.keys(x).length) return;
    localReviewStore.set((prev) => [
      { id: `lr-${Date.now()}`, slug, rating, title: title.trim(), body: body.trim(), author: author.trim(), date: new Date().toISOString() },
      ...prev,
    ]);
    toast({ tone: "success", title: "Thanks for your review", body: "It will appear once the team has moderated it." });
    onClose();
  };
  const field = "mt-1 w-full rounded-md border border-line-strong bg-surface px-3 text-[0.9375rem] aria-[invalid=true]:border-danger";
  const E = (k: string) => (err[k] ? <span className="mt-1 block text-xs font-semibold text-danger">{err[k]}</span> : null);

  return (
    <Modal open onClose={onClose} title="Write a review" size="md">
      <form onSubmit={submit} noValidate className="space-y-4 text-sm">
        <p className="text-ink-2">Reviewing <span className="font-semibold text-ink">{productName}</span></p>
        <fieldset>
          <legend className="font-semibold">Your rating</legend>
          <div className="mt-1 flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
                <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
                <Star className={cn("size-8 rounded peer-focus-visible:outline-2 peer-focus-visible:outline-brand-signal", n <= (hover || rating) ? "fill-brand-signal text-brand-signal" : "text-line-strong")} />
                <span className="sr-only">{n} star{n > 1 ? "s" : ""}</span>
              </label>
            ))}
          </div>
          {E("rating")}
        </fieldset>
        <label className="block font-semibold">Headline
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} aria-invalid={!!err.title} className={cn(field, "h-11")} />
          {E("title")}
        </label>
        <label className="block font-semibold">Your review
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={1000} placeholder="How was the fit, finish and ride?" aria-invalid={!!err.body} className={cn(field, "py-2")} />
          {E("body")}
        </label>
        <label className="block font-semibold">Name
          <input value={author} onChange={(e) => setAuthor(e.target.value)} autoComplete="name" placeholder="e.g. Arjun K." aria-invalid={!!err.author} className={cn(field, "h-11")} />
          {E("author")}
        </label>
        <Button type="submit" className="w-full">Submit review</Button>
        <p className="text-xs text-ink-3">Reviews are checked by the Neomoto team before they go live (see admin review moderation).</p>
      </form>
    </Modal>
  );
}
