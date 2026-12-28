import { AlertCircle } from 'lucide-react';
import { formatFinancialYearDisplay } from '../engine/dates';
import type { AnnualFinancialRecord, FinancialSummary } from '../engine/types';
import { formatInrCompact, formatPercent } from '../engine/units';

interface FinancialHighlightsProps {
  summary: FinancialSummary;
  annualSeries: AnnualFinancialRecord[];
}

export function FinancialHighlights({ summary, annualSeries }: FinancialHighlightsProps) {
  const latestFy = formatFinancialYearDisplay(summary.latestYear);
  const hasDistortedPrior = Boolean(summary.referenceComparison);
  const firstReported = annualSeries.find((r) => !r.isMissing && r.revenueInr !== null) ?? null;

  return (
    <section
      id="financials"
      aria-labelledby="highlights-heading"
      className="mx-auto max-w-[1200px] px-5 pt-20 pb-8 sm:px-8 sm:pt-28"
    >
      {/* Signature Sequence two-tone editorial lead-in */}
      <h2
        id="highlights-heading"
        className="max-w-[42ch] text-[24px] leading-[1.35] font-light tracking-[-0.015em] text-[#0D0D0E] sm:text-[30px]"
      >
        {firstReported && summary.latestRevenueInr !== null
          ? `From ${formatInrCompact(firstReported.revenueInr)} to ${formatInrCompact(summary.latestRevenueInr)} across ${summary.totalReportedPeriods} reported periods.`
          : `Financial summary across ${summary.totalReportedPeriods} reported periods.`}{' '}
        <span className="text-[#99A1AF]">
          Every rupee normalized to exact INR, with losses, revisions, and missing years shown without distortion.
        </span>
      </h2>

      {/* Wide single rounded-[24px] 3-column metrics card with giant light numerals */}
      <div className="mt-10 grid divide-y divide-[#E5E7EB] overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {/* Column 1: Latest revenue */}
        <article className="p-8 sm:p-10">
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#6B7280]">
            <span>Latest Revenue</span>
            <span className="font-mono text-[11px] text-[#99A1AF]">{latestFy}</span>
          </div>
          <p className="tabular-nums mt-4 text-[44px] leading-none font-light tracking-[-0.03em] text-[#0D0D0E] sm:text-[52px]">
            {formatInrCompact(summary.latestRevenueInr)}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-[#6B7280]">
            {summary.overallTrendLabel}. Profitable in {summary.positiveProfitYears.length} of{' '}
            {summary.totalReportedPeriods} reported years.
          </p>
        </article>

        {/* Column 2: Net profit & margin */}
        <article className="p-8 sm:p-10">
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#6B7280]">
            <span>Net Profit &amp; Margin</span>
            <span className="font-mono text-[11px] text-[#99A1AF]">{latestFy}</span>
          </div>
          <p className="tabular-nums mt-4 flex items-baseline gap-2.5">
            <span
              className={`text-[44px] leading-none font-light tracking-[-0.03em] sm:text-[52px] ${
                summary.latestProfitInr !== null && summary.latestProfitInr < 0
                  ? 'text-[#B91C1C]'
                  : 'text-[#007956]'
              }`}
            >
              {formatInrCompact(summary.latestProfitInr)}
            </span>
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-[#6B7280]">
            <strong className="tabular-nums font-medium text-[#0D0D0E]">
              {formatPercent(summary.latestProfitMarginPct, 2)}
            </strong>{' '}
            net profit margin. Loss years:{' '}
            {summary.negativeProfitYears.map(formatFinancialYearDisplay).join(', ') || 'None'}.
          </p>
        </article>

        {/* Column 3: Growth with transparent warning */}
        <article className={`p-8 sm:p-10 ${hasDistortedPrior ? 'bg-[#FFFDFB]' : ''}`}>
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#6B7280]">
            <span>{hasDistortedPrior ? '2-Yr Revenue Growth' : 'YoY Revenue Growth'}</span>
            <span className="font-mono text-[11px] whitespace-nowrap text-[#99A1AF]">
              {hasDistortedPrior && summary.referenceComparison
                ? `${summary.referenceComparison.baseYear.slice(2, 4)}–${summary.referenceComparison.targetYear.slice(-2)}`
                : summary.latestComparisonYear
                  ? `vs ${summary.latestComparisonYear}`
                  : latestFy}
            </span>
          </div>
          {hasDistortedPrior && summary.referenceComparison ? (
            <>
              <p className="tabular-nums mt-4 text-[44px] leading-none font-light tracking-[-0.03em] text-[#4F39F6] sm:text-[52px]">
                {formatPercent(summary.referenceComparison.revenuePctChange, 1, true)}
              </p>
              <p className="mt-3 flex items-start gap-1.5 text-[12.5px] leading-relaxed text-[#B45309]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  1-yr YoY ({formatPercent(summary.latestGrowthPct, 0, true)}) distorted by FY 2023–24 unit flag
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="tabular-nums mt-4 text-[44px] leading-none font-light tracking-[-0.03em] text-[#0D0D0E] sm:text-[52px]">
                {formatPercent(summary.latestGrowthPct, 1, true)}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-[#6B7280]">
                {summary.latestGrowthNote ?? 'Single-year comparison'}
              </p>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
