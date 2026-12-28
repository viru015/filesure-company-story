import type { AnomalyRecord } from '../engine/types';

interface MethodologySectionProps {
  anomalies: AnomalyRecord[];
}

const STEPS = [
  {
    num: '01',
    title: 'Financial Normalization',
    body: 'Every monetary field in Accounts filings is converted to exact Indian Rupees (INR) internally before aggregation: rupees (×1), lakhs (×1,00,000), and crores (×1,00,00,000).',
  },
  {
    num: '02',
    title: 'Revenue & Profit Calculations',
    body: 'Profit margin is Net Profit ÷ Revenue (null when revenue is zero). YoY percentages are suppressed across zero or negative bases to prevent misleading growth figures.',
  },
  {
    num: '03',
    title: 'Duplicate Filing Handling',
    body: 'Rows are fingerprinted by filing ID plus normalized content (ISO date and exact INR figures). Duplicate S1081 counts once while both raw rows remain visible in the Filing Explorer.',
  },
  {
    num: '04',
    title: 'Revised Filing Precedence',
    body: 'When multiple Accounts filings share a financial year, the filing marked "Revised" is selected as primary. For FY 2021–22, S1171 supersedes S1166 with full audit history kept.',
  },
  {
    num: '05',
    title: 'Missing-Year Representation',
    body: 'Absent financial years (FY 2020–21) are represented as explicit empty gaps—never zero revenue or zero profit. Comparisons spanning a missing year disclose the gap directly.',
  },
  {
    num: '06',
    title: 'Zero Silent Edits',
    body: 'Suspected unit-label mismatches (S1239) and date contradictions (S1190 vs S1102) are never silently corrected. Everything executes deterministically in TypeScript with zero LLM APIs.',
  },
];

export function MethodologySection({ anomalies }: MethodologySectionProps) {
  const unresolved = anomalies.filter((a) => a.status === 'unresolved');

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-16"
    >
      {/* Signature Sequence DARK rounded-[24px] contrast band */}
      <div className="seq-dark-band px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-[12px] font-medium tracking-[0.1em] text-[#A4B3FF] uppercase">
            Methodology &amp; Auditability
          </p>
          <h2
            id="methodology-heading"
            className="mt-3 font-serif text-[36px] leading-[1.08] font-light tracking-[-0.02em] text-white sm:text-[46px]"
          >
            Built for transparent verification
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] font-light text-white/65">
            Every figure on this page is reproducible directly from the unchanged source dataset using deterministic financial rules.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((item) => (
            <article
              key={item.num}
              className="rounded-[16px] border border-white/12 bg-white/[0.04] p-6 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              <span className="font-mono text-[11px] font-medium text-[#A4B3FF]">
                {item.num}
              </span>
              <h3 className="mt-3 text-[16px] font-medium text-white">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.62] font-light text-white/65">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {unresolved.length > 0 && (
          <div className="mt-10 rounded-[16px] border border-red-400/25 bg-red-500/[0.08] p-6">
            <h3 className="text-[11px] font-semibold tracking-[0.12em] text-red-300 uppercase">
              Remaining Unresolved Items ({unresolved.length})
            </h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-white/75">
              {unresolved.map((u) => (
                <li key={u.id} className="flex gap-2.5">
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] font-medium text-red-300">
                    {u.id}
                  </span>
                  <span>
                    <strong className="font-medium text-white">{u.title}:</strong>{' '}
                    {u.resolutionNote}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
