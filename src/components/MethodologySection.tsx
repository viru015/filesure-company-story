import type { AnomalyRecord } from '../engine/types';
import { SectionHeading } from './SectionHeading';

interface MethodologySectionProps {
  anomalies: AnomalyRecord[];
}

const STEPS = [
  {
    num: '01',
    title: 'Financial Normalization',
    body: 'Every monetary field in Accounts filings is converted to exact Indian Rupees (INR) internally before aggregation or comparison: rupees (×1), lakhs (×1,00,000), and crores (×1,00,00,000). The interface formats figures in readable ₹ L or ₹ Cr while keeping exact INR in tooltips and tables.',
  },
  {
    num: '02',
    title: 'Revenue & Profit Calculations',
    body: 'Profit margin is Net Profit ÷ Revenue (null when revenue is zero). Year-over-year percentage changes are suppressed when the prior base is zero or negative, avoiding misleading percentages during loss-to-profit transitions.',
  },
  {
    num: '03',
    title: 'Duplicate Filing Handling',
    body: 'Rows are fingerprinted using filing ID plus normalized content (ISO date and exact INR figures). Identical duplicates like S1081 (29/10/2019 vs 2019-10-29) count once in financial totals while both raw rows remain visible in the Filing Explorer.',
  },
  {
    num: '04',
    title: 'Revised Filing Precedence',
    body: 'When multiple Accounts filings share a financial year, the engine selects the submission marked "Revised" (tie-broken by latest filing date) as primary. For FY 2021–22, S1171 supersedes S1166; both records remain preserved for audit inspection.',
  },
  {
    num: '05',
    title: 'Missing-Year Representation',
    body: 'Absent financial years between the earliest and latest reported periods (FY 2020–21) are represented as explicit empty gaps—never zero revenue or zero profit. Comparisons spanning a missing year disclose the gap directly.',
  },
  {
    num: '06',
    title: 'Data-Quality Limitations',
    body: 'Suspected unit-label mismatches (S1239) and chronological contradictions (S1190 vs S1102) are never silently corrected or explained away. All parsing, math, and detection execute locally in strict TypeScript with zero LLM APIs.',
  },
];

export function MethodologySection({ anomalies }: MethodologySectionProps) {
  const unresolved = anomalies.filter((a) => a.status === 'unresolved');

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="fs-section-rule py-16 sm:py-24"
    >
      <SectionHeading
        id="methodology-heading"
        eyebrow="Methodology & Transparency"
        title="How These Conclusions Were Reached"
        description="Every figure on this page is reproducible directly from the unchanged source dataset using deterministic financial rules."
      />

      <div className="grid gap-x-10 gap-y-8 border-t border-[var(--fs-border)] pt-8 md:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((item) => (
          <article key={item.num}>
            <span className="font-mono text-[11px] font-medium text-[var(--fs-accent)]">
              {item.num}
            </span>
            <h3 className="mt-2 text-[16px] font-medium tracking-[-0.01em] text-[var(--fs-ink)]">
              {item.title}
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.65] text-[var(--fs-ink-secondary)]">
              {item.body}
            </p>
          </article>
        ))}
      </div>

      {unresolved.length > 0 && (
        <div className="mt-12 rounded-[10px] border border-[var(--fs-danger-border)] bg-[var(--fs-danger-soft)]/55 p-6">
          <h3 className="text-[11px] font-semibold tracking-[0.12em] text-[var(--fs-danger)] uppercase">
            Remaining Unresolved Items ({unresolved.length})
          </h3>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--fs-ink-secondary)]">
            {unresolved.map((u) => (
              <li key={u.id} className="flex gap-2.5">
                <span className="font-mono text-[11px] font-medium text-[var(--fs-danger)] shrink-0 mt-0.5">
                  {u.id}
                </span>
                <span>
                  <strong className="font-medium text-[var(--fs-ink)]">{u.title}:</strong>{' '}
                  {u.resolutionNote}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
