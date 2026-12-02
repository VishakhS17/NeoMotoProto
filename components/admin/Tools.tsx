"use client";
import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Check, FileUp, Plus, RefreshCcw, Trash2, Upload, X } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { AdminData } from "@/lib/data";
import { cn } from "@/lib/format";
import { AdminHeader, Card, DemoNote, Stat, field, tbl } from "./ui";

/** Minimal CSV parser (quoted fields, commas, CRLF). Enough for the demo files. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c.trim())) rows.push(row.map((c) => c.trim()));
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row.map((c) => c.trim()));
  return rows;
}

// ---------------- SEO redirect manager ----------------
type Redirect = { id: string; from: string; to: string; code: number; hits: number };
type Issue = { kind: "loop" | "chain" | "self" | "duplicate" | "invalid"; text: string; finalTo?: string };

const KNOWN = ["/", "/products", "/collections", "/brands", "/wholesale", "/contact", "/about", "/faq", "/policies", "/cart", "/track", "/account", "/search"];
const norm = (p: string) => (p.trim().replace(/\/+$/, "") || "/").toLowerCase();

/** Follows each rule through the others to find loops and chains (A→B→C should be A→C). */
export function analyseRedirects(list: Redirect[]): Record<string, Issue[]> {
  const byFrom = new Map<string, Redirect>();
  const out: Record<string, Issue[]> = {};
  const seen = new Map<string, number>();
  for (const r of list) seen.set(norm(r.from), (seen.get(norm(r.from)) ?? 0) + 1);
  for (const r of list) if (!byFrom.has(norm(r.from))) byFrom.set(norm(r.from), r);
  for (const r of list) {
    const issues: Issue[] = [];
    if (!/^\/[^\s]*$/.test(r.from) || !/^(\/[^\s]*|https?:\/\/\S+)$/.test(r.to)) issues.push({ kind: "invalid", text: "Paths must start with / (or the target can be a full URL)." });
    if ((seen.get(norm(r.from)) ?? 0) > 1) issues.push({ kind: "duplicate", text: `“${r.from}” has more than one rule; only the first is used.` });
    if (norm(r.from) === norm(r.to)) issues.push({ kind: "self", text: "Redirects to itself." });
    else {
      const path = [norm(r.from)];
      let cur = norm(r.to);
      let hops = 1;
      while (byFrom.has(cur) && hops < 20) {
        if (path.includes(cur)) { issues.push({ kind: "loop", text: `Loop: ${[...path, cur].join(" → ")}` }); break; }
        path.push(cur);
        cur = norm(byFrom.get(cur)!.to);
        hops++;
      }
      if (!issues.some((i) => i.kind === "loop")) {
        if (path.includes(cur)) issues.push({ kind: "loop", text: `Loop: ${[...path, cur].join(" → ")}` });
        else if (hops > 1) issues.push({ kind: "chain", text: `Chain of ${hops} hops: ${[...path, cur].join(" → ")}`, finalTo: cur });
      }
    }
    out[r.id] = issues;
  }
  return out;
}

const SAMPLE_CSV = `from,to,code
/product-page/neo-mx-exhaust,/products/neo-mx-exhaust,301
/category/suspension,/collections/suspension,301
/category/old-suspension,/category/suspension,301
/sale,/products?sort=discount,302
/loop-a,/loop-b,301
/loop-b,/loop-a,301`;

export function RedirectsAdmin({ initial }: { initial: AdminData["redirects"] }) {
  const { toast } = useToast();
  const [list, setList] = useState<Redirect[]>(initial);
  const [draft, setDraft] = useState({ from: "", to: "", code: 301 });
  const [filter, setFilter] = useState<"all" | "issues">("all");
  const fileRef = useRef<HTMLInputElement>(null);
  const issues = useMemo(() => analyseRedirects(list), [list]);
  const count = (k: Issue["kind"]) => Object.values(issues).filter((i) => i.some((x) => x.kind === k)).length;
  const shown = list.filter((r) => filter === "all" || issues[r.id]?.length);

  const importCsv = (text: string, name: string) => {
    const rows = parseCsv(text);
    const head = rows[0]?.map((h) => h.toLowerCase()) ?? [];
    const fi = head.indexOf("from"), ti = head.indexOf("to"), ci = head.indexOf("code");
    if (fi < 0 || ti < 0) return toast({ tone: "error", title: "CSV needs “from” and “to” columns", body: "Optional third column: code (301 or 302)." });
    const added = rows.slice(1).filter((r) => r[fi] && r[ti]).map((r, i) => ({ id: `csv-${Date.now()}-${i}`, from: r[fi], to: r[ti], code: r[ci] === "302" ? 302 : 301, hits: 0 }));
    setList((l) => [...l, ...added]);
    toast({ tone: "success", title: `${added.length} redirects imported from ${name}`, body: "Checked for chains and loops below." });
  };
  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 1_000_000) return toast({ tone: "error", title: "File too large for the demo (1 MB max)" });
    f.text().then((t) => importCsv(t, f.name));
  };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.from.startsWith("/") || !draft.to.trim()) return toast({ tone: "error", title: "From must start with / and To can't be empty" });
    setList((l) => [{ id: `r-${Date.now()}`, from: draft.from.trim(), to: draft.to.trim(), code: draft.code, hits: 0 }, ...l]);
    setDraft({ from: "", to: "", code: 301 });
  };
  const flatten = (r: Redirect, to: string) => setList((l) => l.map((x) => (x.id === r.id ? { ...x, to } : x)));
  const flattenAll = () => {
    let n = 0;
    setList((l) => l.map((x) => { const c = issues[x.id]?.find((i) => i.kind === "chain"); if (c?.finalTo) { n++; return { ...x, to: c.finalTo }; } return x; }));
    toast({ tone: "success", title: "Chains flattened", body: `Every chained rule now points straight at its final page.${n ? "" : ""}` });
  };

  return (
    <div>
      <AdminHeader
        isNew
        eyebrow="Marketing"
        title="SEO redirect manager"
        description="Keeps old neomoto.in (Wix) links working after the move. Upload a CSV, then fix chains (A → B → C becomes A → C) and loops before publishing."
        actions={
          <>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} data-testid="redirect-file" />
            <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}><Upload className="size-4" /> Upload CSV</Button>
            <Button size="sm" variant="ghost" onClick={() => importCsv(SAMPLE_CSV, "sample.csv")} data-testid="redirect-sample">Load sample CSV</Button>
          </>
        }
      />
      <div className="mb-4 grid grid-cols-4 gap-4">
        <Stat label="Redirect rules" value={list.length} />
        <Stat label="Loops" value={count("loop")} tone={count("loop") ? "warn" : undefined} />
        <Stat label="Chains" value={count("chain")} tone={count("chain") ? "warn" : undefined} />
        <Stat label="Duplicates or invalid" value={count("duplicate") + count("invalid") + count("self")} tone={count("duplicate") + count("invalid") + count("self") ? "warn" : undefined} />
      </div>
      <Card bodyClass="p-0">
        <form onSubmit={add} className="flex flex-wrap items-end gap-2 border-b border-line px-4 py-3">
          <label className="block text-xs font-semibold text-ink-3">From<input value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} placeholder="/old-path" className={cn(field, "mt-1 w-72 font-mono")} /></label>
          <ArrowRight className="mb-2.5 size-4 text-ink-3" />
          <label className="block text-xs font-semibold text-ink-3">To<input value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} placeholder="/products/new-path" className={cn(field, "mt-1 w-72 font-mono")} /></label>
          <label className="block text-xs font-semibold text-ink-3">Type<select value={draft.code} onChange={(e) => setDraft({ ...draft, code: Number(e.target.value) })} className={cn(field, "mt-1 w-36")}><option value={301}>301 permanent</option><option value={302}>302 temporary</option></select></label>
          <Button size="sm" type="submit"><Plus className="size-4" /> Add</Button>
          <span className="ml-auto flex gap-2">
            {(["all", "issues"] as const).map((f) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn("rounded-full border px-3 py-1 text-sm", filter === f ? "border-ink bg-ink text-white" : "border-line text-ink-2")}>{f === "all" ? "All" : "With issues"}</button>)}
            {count("chain") > 0 && <Button size="sm" variant="secondary" onClick={flattenAll}><RefreshCcw className="size-3.5" /> Flatten all chains</Button>}
          </span>
        </form>
        <table className={tbl.table} data-testid="redirects-table">
          <thead className={tbl.thead}><tr><th className={tbl.th}>From</th><th className={tbl.th}>To</th><th className={tbl.th}>Type</th><th className={`${tbl.th} text-right`}>Hits (30 days)</th><th className={tbl.th}>Check</th><th className={tbl.th}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {shown.map((r) => {
              const is = issues[r.id] ?? [];
              const chain = is.find((i) => i.kind === "chain");
              const unknown = r.to.startsWith("/") && !KNOWN.some((k) => k === "/" ? norm(r.to) === "/" : norm(r.to).startsWith(k)) && !list.some((x) => norm(x.from) === norm(r.to));
              return (
                <tr key={r.id} className={cn(tbl.tr, is.some((i) => i.kind === "loop") && "bg-danger-tint/40")}>
                  <td className={`${tbl.td} font-mono text-[0.8125rem]`}>{r.from}</td>
                  <td className={`${tbl.td} font-mono text-[0.8125rem]`}>{r.to}</td>
                  <td className={tbl.td}><Badge tone={r.code === 301 ? "neutral" : "info"}>{r.code}</Badge></td>
                  <td className={`${tbl.td} text-right`}>{r.hits}</td>
                  <td className={`${tbl.td} max-w-[360px]`}>
                    {is.length === 0 && !unknown && <span className="inline-flex items-center gap-1 text-xs font-semibold text-success"><Check className="size-3.5" /> OK</span>}
                    {is.map((i) => (
                      <p key={i.kind} className={cn("flex items-start gap-1 text-xs font-semibold", i.kind === "loop" || i.kind === "self" ? "text-danger" : "text-warning")} data-testid={`issue-${i.kind}`}>
                        <AlertTriangle className="mt-px size-3.5 shrink-0" /> <span className="font-mono font-normal">{i.text}</span>
                      </p>
                    ))}
                    {unknown && is.length === 0 && <p className="text-xs text-ink-3">Target isn&apos;t a known store page; check it exists.</p>}
                  </td>
                  <td className={tbl.td}>
                    <span className="flex gap-1">
                      {chain?.finalTo && <Button size="sm" variant="ghost" onClick={() => flatten(r, chain.finalTo!)}>Flatten</Button>}
                      <button type="button" aria-label={`Delete redirect from ${r.from}`} onClick={() => setList((l) => l.filter((x) => x.id !== r.id))} className="grid size-9 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-danger"><Trash2 className="size-4" /></button>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <DemoNote className="mt-4">Rules live in this screen only. In production they would be served by the Next.js middleware before any page renders, so old Wix URLs keep their search ranking.</DemoNote>
    </div>
  );
}

// ---------------- Catalogue import wizard ----------------
const TARGETS = [
  { key: "sku", label: "SKU", required: true },
  { key: "name", label: "Product name", required: true },
  { key: "brand", label: "Brand", required: false },
  { key: "collection", label: "Collection", required: true },
  { key: "price", label: "Price (₹, incl. GST)", required: true },
  { key: "sale_price", label: "Sale price", required: false },
  { key: "stock", label: "Stock", required: true },
  { key: "weight_g", label: "Weight (g)", required: false },
  { key: "hsn", label: "HSN code", required: true },
  { key: "gst", label: "GST %", required: true },
] as const;
type TargetKey = (typeof TARGETS)[number]["key"];
const STEPS = ["Upload", "Map columns", "Validate", "Import"];

export function ImportWizard({ sample }: { sample: AdminData["importSample"] }) {
  const config = useCommerce();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<{ name: string; header: string[]; rows: string[][] } | null>(null);
  const [map, setMap] = useState<Record<TargetKey, number>>({} as Record<TargetKey, number>);
  const [progress, setProgress] = useState(0);
  const [skipBad, setSkipBad] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const collections = Object.keys(config.collectionNames);

  const load = (name: string, rows: string[][]) => {
    if (rows.length < 2) return toast({ tone: "error", title: "The file has no data rows" });
    const header = rows[0];
    const auto = Object.fromEntries(TARGETS.map((t) => [t.key, header.findIndex((h) => h.toLowerCase().replace(/[^a-z_]/g, "") === t.key || h.toLowerCase().includes(t.key.split("_")[0]))])) as Record<TargetKey, number>;
    setFile({ name, header, rows: rows.slice(1) });
    setMap(auto);
    setStep(1);
  };
  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) return toast({ tone: "error", title: "Upload a .csv file", body: "Export from Excel or Google Sheets as CSV." });
    f.text().then((t) => load(f.name, parseCsv(t)));
  };

  const validation = useMemo(() => {
    if (!file) return [];
    const seen = new Map<string, number>();
    return file.rows.map((r, i) => {
      const v = (k: TargetKey) => (map[k] >= 0 ? (r[map[k]] ?? "") : "");
      const errs: string[] = [];
      const warns: string[] = [];
      if (!v("sku")) errs.push("Missing SKU");
      if (!v("name")) errs.push("Missing name");
      if (v("collection") && !collections.includes(v("collection"))) errs.push(`Unknown collection “${v("collection")}”`);
      if (!/^\d+(\.\d+)?$/.test(v("price"))) errs.push("Price isn't a number");
      if (v("sale_price") && Number(v("sale_price")) >= Number(v("price"))) warns.push("Sale price isn't below price");
      if (!/^\d+$/.test(v("stock"))) errs.push(`Stock “${v("stock")}” isn't a whole number`);
      if (!/^\d{4,8}$/.test(v("hsn"))) errs.push("HSN must be 4–8 digits");
      if (!v("gst")) errs.push("GST rate missing");
      else if (!["0", "5", "12", "18", "28"].includes(v("gst"))) errs.push("GST must be 0, 5, 12, 18 or 28");
      const sku = v("sku");
      if (sku) { if (seen.has(sku)) errs.push(`Duplicate SKU (row ${seen.get(sku)! + 2})`); else seen.set(sku, i); }
      return { i, sku, name: v("name"), errs, warns };
    });
  }, [file, map, collections]);
  const bad = validation.filter((x) => x.errs.length);
  const good = validation.length - bad.length;
  const missingMap = TARGETS.filter((t) => t.required && !(map[t.key] >= 0));

  const run = () => {
    setStep(3);
    setProgress(0);
    let p = 0;
    const t = setInterval(() => {
      p += 20;
      setProgress(Math.min(100, p));
      if (p >= 100) { clearInterval(t); toast({ tone: "success", title: "Import finished (demo)", body: `${good} products ready. Nothing was written: the catalogue is data/products.json.` }); }
    }, 250);
  };

  return (
    <div>
      <AdminHeader isNew eyebrow="Catalogue" title="Catalogue import" description="Bring products in from a spreadsheet: upload, match columns, fix errors, import. Built for moving the Wix catalogue and for bulk price updates." />
      <ol className="mb-5 flex flex-wrap gap-2" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("flex items-center gap-2 rounded-full border px-3 py-1 text-sm", i === step ? "border-ink bg-ink text-white" : i < step ? "border-success/40 bg-success-tint text-success" : "border-line text-ink-3")} aria-current={i === step ? "step" : undefined}>
            {i < step ? <Check className="size-3.5" /> : <span className="nums text-xs">{i + 1}</span>} {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Card>
          <div
            className="grid place-items-center rounded-lg border-2 border-dashed border-line-strong bg-paper px-6 py-14 text-center"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
          >
            <FileUp className="size-10 text-brand" />
            <p className="mt-3 font-semibold">Drop a CSV here, or choose a file</p>
            <p className="mt-1 text-sm text-ink-3">Columns: SKU, name, brand, collection, price, sale price, stock, weight, HSN, GST. Max 5,000 rows.</p>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} data-testid="import-file" />
            <div className="mt-4 flex gap-2">
              <Button onClick={() => fileRef.current?.click()}><Upload className="size-4" /> Choose file</Button>
              <Button variant="secondary" onClick={() => load("neomoto-sample.csv", [sample.columns, ...sample.rows])} data-testid="import-sample">Use sample file</Button>
            </div>
          </div>
        </Card>
      )}

      {step === 1 && file && (
        <Card title={`Match columns · ${file.name} · ${file.rows.length} rows`}>
          <div className="grid gap-3 md:grid-cols-2" data-testid="import-map">
            {TARGETS.map((t) => (
              <label key={t.key} className="grid grid-cols-[180px_1fr] items-center gap-3 text-sm">
                <span className="font-semibold">{t.label}{t.required && <span className="text-danger"> *</span>}</span>
                <select value={map[t.key] ?? -1} onChange={(e) => setMap((m) => ({ ...m, [t.key]: Number(e.target.value) }))} className={cn(field, t.required && !(map[t.key] >= 0) && "border-danger")}>
                  <option value={-1}>— not in file —</option>
                  {file.header.map((h, i) => <option key={i} value={i}>{h} (e.g. {file.rows[0]?.[i] || "blank"})</option>)}
                </select>
              </label>
            ))}
          </div>
          {missingMap.length > 0 && <p className="mt-3 text-sm font-semibold text-danger">Match the required fields: {missingMap.map((m) => m.label).join(", ")}.</p>}
          <div className="mt-5 flex justify-between border-t border-line pt-4">
            <Button variant="ghost" onClick={() => { setFile(null); setStep(0); }}>Start over</Button>
            <Button disabled={missingMap.length > 0} onClick={() => setStep(2)}>Check the rows</Button>
          </div>
        </Card>
      )}

      {step === 2 && file && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Stat label="Rows" value={validation.length} />
            <Stat label="Ready to import" value={good} />
            <Stat label="Rows with errors" value={bad.length} tone={bad.length ? "warn" : undefined} />
          </div>
          <Card bodyClass="p-0">
            <table className={tbl.table} data-testid="import-validate">
              <thead className={tbl.thead}><tr><th className={tbl.th}>Row</th><th className={tbl.th}>SKU</th><th className={tbl.th}>Name</th><th className={tbl.th}>Result</th></tr></thead>
              <tbody>
                {validation.map((v) => (
                  <tr key={v.i} className={cn(tbl.tr, v.errs.length > 0 && "bg-danger-tint/40")}>
                    <td className={tbl.td}>{v.i + 2}</td>
                    <td className={`${tbl.td} font-mono text-[0.8125rem]`}>{v.sku || "—"}</td>
                    <td className={tbl.td}>{v.name || "—"}</td>
                    <td className={tbl.td}>
                      {v.errs.length === 0 && v.warns.length === 0 && <span className="inline-flex items-center gap-1 text-xs font-semibold text-success"><Check className="size-3.5" /> Ready</span>}
                      {v.errs.map((e) => <p key={e} className="flex items-center gap-1 text-xs font-semibold text-danger"><X className="size-3.5" /> {e}</p>)}
                      {v.warns.map((e) => <p key={e} className="flex items-center gap-1 text-xs font-semibold text-warning"><AlertTriangle className="size-3.5" /> {e}</p>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={skipBad} onChange={(e) => setSkipBad(e.target.checked)} className="accent-[var(--color-brand)]" /> Skip rows with errors and import the rest</label>
            <div className="mt-4 flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>Back to mapping</Button>
              <Button disabled={good === 0 || (!skipBad && bad.length > 0)} onClick={run} data-testid="import-run">Import {good} products</Button>
            </div>
          </Card>
        </div>
      )}

      {step === 3 && (
        <Card>
          <p className="font-semibold">{progress < 100 ? "Importing…" : "Import complete"}</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress}%` }} />
          </div>
          {progress >= 100 && (
            <div className="mt-4" data-testid="import-done">
              <ul className="nums grid grid-cols-3 gap-4 text-sm">
                <li className="rounded-md border border-line p-3"><b className="block font-display text-2xl">{Math.max(0, good - 1)}</b>new products</li>
                <li className="rounded-md border border-line p-3"><b className="block font-display text-2xl">{good > 0 ? 1 : 0}</b>updated (SKU already existed)</li>
                <li className="rounded-md border border-line p-3"><b className="block font-display text-2xl">{bad.length}</b>skipped with errors</li>
              </ul>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" onClick={() => { setFile(null); setStep(0); }}>Import another file</Button>
                <Button variant="ghost" onClick={() => toast({ tone: "info", title: "Error report prepared (demo)" })}>Download error report</Button>
              </div>
            </div>
          )}
          <DemoNote className="mt-4">Simulated: nothing is written. With a database, this step would upsert by SKU through lib/data.ts.</DemoNote>
        </Card>
      )}
    </div>
  );
}
