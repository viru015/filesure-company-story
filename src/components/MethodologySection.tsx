import { BookOpen } from 'lucide-react';
import type { AnomalyRecord } from '../engine/types';

interface MethodologySectionProps {
  anomalies: AnomalyRecord[];
}

export function MethodologySection({ anomalies }: MethodologySectionProps) {
  const unresolved = anomalies.filter((a) => a.status === 'unresolved');

  const items = [
    {
      title: 'Unit Normalization',
      body: 'Every monetary field in Accounts filings is converted to exact Indian Rupees (INR) internally before aggregation or comparison: rupees (×1), lakhs (×1,00,000), and crores (×1,00,00,000). The UI formats amounts consistently in ₹ L or ₹ Cr for readability while retaining exact INR in tooltips and data tables.',
    },
    {
      title: 'Duplicate Filing Detection',
      body: 'Each row is fingerprinted using its filing ID combined with a normalized content signature (using parsed ISO dates and INR amounts). Identical duplicates like S1081 (whose dates differed only as 29/10/2019 vs 2019-10-29) are counted once in metrics while preserved in the Filing Register. Conflicting same-ID rows are never silently dropped.',
    },
    {
      title: 'Revised Filing Precedence',
      body: 'When multiple Accounts filings share a financial year (as in FY 2021–22), the engine selects the submission marked "Revised" (tie-broken by latest filing date) as the primary value. In this dataset, S1171 (filed 15 Dec 2022) supersedes S1166 (filed 27 Oct 2022). Both records remain visible for audit verification.',
    },
    {
      title: 'Missing Financial Years',
      body: 'Any financial year absent between the earliest and latest reported periods (FY 2020–21) is represented as an explicit gap—never zero revenue or zero profit. Comparisons spanning a missing year are flagged as multi-year changes rather than single-year YoY growth.',
    },
    {
      title: 'Growth & Margin Rules',
      body: 'Profit margin is Net Profit ÷ Revenue (null when revenue is zero). Year-over-year percentage change is suppressed when the prior base is zero or negative (for example, turning from loss to profit is reported descriptively rather than as a misleading negative percentage).',
    },
    {
      title: 'Deterministic Execution',
      body: 'All parsing, normalization, calculations, anomaly detection, and narratives execute locally in strict TypeScript with zero LLM API calls, zero backend dependencies, and zero fabricated values.',
    },
  ];

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="border-t border-[#E3E0D8] py-10"
    >
      <div className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-[#5A6577] uppercase">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Methodology &amp; Transparency
        </p>
        <h2
          id="methodology-heading"
          className="mt-1 font-serif text-[32px] leading-tight text-[#0F1E33]"
        >
          How These Conclusions Were Reached
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.title} className="editorial-card rounded-sm p-4">
            <h3 className="text-[14px] font-semibold text-[#0F1E33]">{item.title}</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#475365]">
              {item.body}
            </p>
          </article>
        ))}
      </div>

      {unresolved.length > 0 && (
        <div className="mt-5 rounded-sm border border-[#E8B8B8] bg-[#FFFDFD] p-4">
          <h3 className="text-xs font-semibold tracking-wide text-[#9B2323] uppercase">
            Remaining Unresolved Items ({unresolved.length})
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[12.5px] text-[#475365]">
            {unresolved.map((u) => (
              <li key={u.id}>
                <strong className="font-medium text-[#0F1E33]">{u.title}:</strong>{' '}
                {u.resolutionNote}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
