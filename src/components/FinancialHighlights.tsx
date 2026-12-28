import { AlertCircle, ArrowUpRight, TrendingUp } from 'lucide-react';
import { formatFinancialYearDisplay } from '../engine/dates';
import type { FinancialSummary } from '../engine/types';
import { formatInrCompact, formatPercent } from '../engine/units';

interface FinancialHighlightsProps {
  summary: FinancialSummary;
}

export function FinancialHighlights({ summary }: FinancialHighlightsProps) {
  const latestFy = formatFinancialYearDisplay(summary.latestYear);
  const hasDistortedPrior = Boolean(summary.referenceComparison);

  return (
    <section
      id="financials"
      aria-labelledby="highlights-heading"
      className="py-6"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="highlights-heading"
          className="text-[12px] font-semibold tracking-[0.1em] text-[#5A6577] uppercase"
        >
          Financial Highlights
        </h2>
        <p className="text-xs text-[#5A6577]">
          All values normalized to INR internally · {summary.totalReportedPeriods} reported periods
          {summary.missingPeriods.length > 0
            ? ` · ${summary.missingPeriods.map(formatFinancialYearDisplay).join(', ')} missing`
            : ''}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* Latest revenue */}
        <article className="editorial-card rounded-sm p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
              Revenue
            </span>
            <span className="font-mono text-[10px] text-[#5A6577]">{latestFy}</span>
          </div>
          <p className="tabular-nums mt-2 text-[26px] leading-none font-semibold tracking-tight text-[#0F1E33]">
            {formatInrCompact(summary.latestRevenueInr)}
          </p>
          <p className="mt-2 text-[11.5px] text-[#5A6577]">
            As reported in S1266 (lakhs)
          </p>
        </article>

        {/* Latest profit */}
        <article className="editorial-card rounded-sm p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
              Net Profit
            </span>
            <span className="font-mono text-[10px] text-[#5A6577]">{latestFy}</span>
          </div>
          <p
            className={`tabular-nums mt-2 text-[26px] leading-none font-semibold tracking-tight ${
              summary.latestProfitInr !== null && summary.latestProfitInr < 0
                ? 'text-[#9B2323]'
                : 'text-[#165B40]'
            }`}
          >
            {formatInrCompact(summary.latestProfitInr)}
          </p>
          <p className="mt-2 text-[11.5px] text-[#5A6577]">
            Profitable in {summary.positiveProfitYears.length} of {summary.totalReportedPeriods} FYs
          </p>
        </article>

        {/* Profit margin */}
        <article className="editorial-card rounded-sm p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
              Profit Margin
            </span>
            <span className="font-mono text-[10px] text-[#5A6577]">{latestFy}</span>
          </div>
          <p className="tabular-nums mt-2 text-[26px] leading-none font-semibold tracking-tight text-[#0F1E33]">
            {formatPercent(summary.latestProfitMarginPct, 2)}
          </p>
          <p className="mt-2 text-[11.5px] text-[#5A6577]">
            Net profit ÷ revenue
          </p>
        </article>

        {/* Revenue growth (with transparent unit-error warning!) */}
        <article
          className={`editorial-card rounded-sm p-4 ${
            hasDistortedPrior ? 'border-[#E6C591] bg-[#FFFCF6]' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
              {hasDistortedPrior ? '2-Yr Rev. Growth' : 'YoY Rev. Growth'}
            </span>
            <span className="font-mono text-[10px] text-[#5A6577]">
              {hasDistortedPrior && summary.referenceComparison
                ? `${summary.referenceComparison.baseYear}→${summary.referenceComparison.targetYear}`
                : summary.latestComparisonYear
                  ? `vs ${summary.latestComparisonYear}`
                  : latestFy}
            </span>
          </div>
          {hasDistortedPrior && summary.referenceComparison ? (
            <>
              <p className="tabular-nums mt-2 flex items-center gap-1 text-[26px] leading-none font-semibold tracking-tight text-[#165B40]">
                {formatPercent(summary.referenceComparison.revenuePctChange, 1, true)}
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </p>
              <p className="mt-2 flex items-start gap-1 text-[11px] leading-snug text-[#8A4F08]">
                <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                <span>
                  1-yr YoY ({formatPercent(summary.latestGrowthPct, 0, true)}) distorted by FY 2023–24 unit flag
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="tabular-nums mt-2 text-[26px] leading-none font-semibold tracking-tight text-[#0F1E33]">
                {formatPercent(summary.latestGrowthPct, 1, true)}
              </p>
              <p className="mt-2 text-[11.5px] text-[#5A6577]">
                {summary.latestGrowthNote ?? 'Single-year comparison'}
              </p>
            </>
          )}
        </article>

        {/* Overall revenue trend */}
        <article className="editorial-card rounded-sm p-4 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
              Overall Trend
            </span>
            <TrendingUp className="h-3.5 w-3.5 text-[#165B40]" aria-hidden="true" />
          </div>
          <p className="tabular-nums mt-2 text-[20px] leading-tight font-semibold tracking-tight text-[#0F1E33]">
            {summary.overallTrendLabel}
          </p>
          <p className="mt-2 text-[11.5px] text-[#5A6577]">
            Loss years: {summary.negativeProfitYears.map(formatFinancialYearDisplay).join(', ') || 'None'}
          </p>
        </article>
      </div>
    </section>
  );
}
