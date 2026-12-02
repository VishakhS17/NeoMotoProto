"use client";
import type { Totals } from "@/lib/pricing";

const fmt2 = (n: number) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** C2 GST breakdown grouped by rate. GST is always shown in INR, as on the tax invoice. */
export function GstBreakdown({ totals, stateName }: { totals: Totals; stateName?: string }) {
  if (totals.supply === "export")
    return (
      <p className="text-xs text-ink-2" data-testid="gst-export">
        Export of goods: zero-rated supply (IGST 0% under LUT, prototype assumption). Taxable value {fmt2(totals.taxable)}.
      </p>
    );
  const byRate = new Map<number, { taxable: number; cgst: number; sgst: number; igst: number }>();
  for (const r of totals.rows) {
    const g = byRate.get(r.rate) ?? { taxable: 0, cgst: 0, sgst: 0, igst: 0 };
    g.taxable += r.taxable; g.cgst += r.cgst; g.sgst += r.sgst; g.igst += r.igst;
    byRate.set(r.rate, g);
  }
  const intra = totals.supply === "intra";
  return (
    <div data-testid="gst-breakdown">
      <p className="mb-2 text-xs text-ink-3">
        {intra ? `Intra-state supply (Karnataka): CGST + SGST.` : `Inter-state supply${stateName ? ` to ${stateName}` : ""}: IGST.`} Prices include GST.
      </p>
      <table className="nums w-full text-xs">
        <thead>
          <tr className="text-left text-ink-3">
            <th className="py-1 font-semibold">Rate</th>
            <th className="py-1 text-right font-semibold">Taxable</th>
            {intra ? (
              <>
                <th className="py-1 text-right font-semibold">CGST</th>
                <th className="py-1 text-right font-semibold">SGST</th>
              </>
            ) : (
              <th className="py-1 text-right font-semibold">IGST</th>
            )}
          </tr>
        </thead>
        <tbody>
          {[...byRate.entries()].map(([rate, g]) => (
            <tr key={rate} className="border-t border-line">
              <td className="py-1.5">{rate}%</td>
              <td className="py-1.5 text-right">{fmt2(g.taxable)}</td>
              {intra ? (
                <>
                  <td className="py-1.5 text-right">{fmt2(g.cgst)}</td>
                  <td className="py-1.5 text-right">{fmt2(g.sgst)}</td>
                </>
              ) : (
                <td className="py-1.5 text-right">{fmt2(g.igst)}</td>
              )}
            </tr>
          ))}
          <tr className="border-t border-line font-semibold text-ink">
            <td className="py-1.5">Total</td>
            <td className="py-1.5 text-right">{fmt2(totals.taxable)}</td>
            <td className="py-1.5 text-right" colSpan={intra ? 2 : 1}>GST {fmt2(totals.tax)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
