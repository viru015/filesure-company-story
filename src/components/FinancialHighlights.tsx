import { AlertCircle, ArrowUpRight } from 'lucide-react';
import { formatFinancialYearDisplay } from '../engine/dates';
import type { FinancialSummary } from '../engine/types';
import { formatInrCompact, formatPercent } from '../engine/units';
import { SectionHeading } from './SectionHeading';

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
      className="pt-12 pb-6 sm:pt-16"
    >
      <SectionHeading
        id="highlights-heading"
        eyebrow="Financial Performance"
        title="Revenue, Profit & Margin at a Glance"
        description={`All reported amounts normalized to exact INR internally across ${summary.totalReportedPeriods} filing periods${summary.missingPeriods.length > 0 ? ` (${summary.missingPeriods.map(formatFinancialYearDisplay).join(', ')} absent)` : ''}.`}
      />

      {/* Restrained hairline editorial metric strip — NOT heavy identical boxed cards */}
      <div className="fs-card grid divide-y divide-[var(--fs-border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
        {/* Metric 1: Latest revenue */}
        <article className="p-6 sm:border-r sm:border-b sm:border-[var(--fs-border-subtle)] lg:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--fs-ink-muted)] uppercase">
              Latest Revenue
            </span>
            <span className="font-mono text-[10.5px] text-[var(--fs-ink-faint)]">
              {latestFy}
            </span>
          </div>
          <p className="tabular-nums mt-3 text-[30px] leading-none font-medium tracking-[-0.025em] text-[var(--fs-ink)]">
            {formatInrCompact(summary.latestRevenueInr)}
          </p>
          <p className="mt-2.5 text-[12px] text-[var(--fs-ink-muted)]">
            {summary.overallTrendLabel}
          </p>
        </article>

        {/* Metric 2: Latest profit */}
        <article className="p-6 sm:border-b sm:border-[var(--fs-border-subtle)] lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--fs-ink-muted)] uppercase">
              Net Profit
            </span>
            <span className="font-mono text-[10.5px] text-[var(--fs-ink-faint)]">
              {latestFy}
            </span>
          </div>
          <p
            className={`tabular-nums mt-3 text-[30px] leading-none font-medium tracking-[-0.025em] ${
              summary.latestProfitInr !== null && summary.latestProfitInr < 0
                ? 'text-[var(--fs-danger)]'
                : 'text-[var(--fs-accent)]'
            }`}
          >
            {formatInrCompact(summary.latestProfitInr)}
          </p>
          <p className="mt-2.5 text-[12px] text-[var(--fs-ink-muted)]">
            Profitable in {summary.positiveProfitYears.length} of{' '}
            {summary.totalReportedPeriods} reported FYs
          </p>
        </article>

        {/* Metric 3: Margin */}
        <article className="p-6 sm:border-r sm:border-[var(--fs-border-subtle)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--fs-ink-muted)] uppercase">
              Profit Margin
            </span>
            <span className="font-mono text-[10.5px] text-[var(--fs-ink-faint)]">
              {latestFy}
            </span>
          </div>
          <p className="tabular-nums mt-3 text-[30px] leading-none font-medium tracking-[-0.025em] text-[var(--fs-ink)]">
            {formatPercent(summary.latestProfitMarginPct, 2)}
          </p>
          <p className="mt-2.5 text-[12px] text-[var(--fs-ink-muted)]">
            Loss years:{' '}
            {summary.negativeProfitYears.map(formatFinancialYearDisplay).join(', ') || 'None'}
          </p>
        </article>

        {/* Metric 4: Growth with transparent warning */}
        <article
          className={`p-6 ${hasDistortedPrior ? 'bg-[#FFFDF8]' : ''}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--fs-ink-muted)] uppercase">
              {hasDistortedPrior ? '2-Yr Rev. Growth' : 'YoY Rev. Growth'}
            </span>
            <span className="font-mono text-[10.5px] whitespace-nowrap text-[var(--fs-ink-faint)]">
              {hasDistortedPrior && summary.referenceComparison
                ? `${summary.referenceComparison.baseYear.slice(2, 4)}–${summary.referenceComparison.targetYear.slice(-2)}`
                : summary.latestComparisonYear
                  ? `vs ${summary.latestComparisonYear}`
                  : latestFy}
            </span>
          </div>
          {hasDistortedPrior && summary.referenceComparison ? (
            <>
              <p className="tabular-nums mt-3 flex items-center gap-1 text-[30px] leading-none font-medium tracking-[-0.025em] text-[var(--fs-accent)]">
                {formatPercent(summary.referenceComparison.revenuePctChange, 1, true)}
                <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </p>
              <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-snug text-[var(--fs-warning)]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  1-yr YoY ({formatPercent(summary.latestGrowthPct, 0, true)}) distorted by FY 2023–24 unit flag
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="tabular-nums mt-3 text-[30px] leading-none font-medium tracking-[-0.025em] text-[var(--fs-ink)]">
                {formatPercent(summary.latestGrowthPct, 1, true)}
              </p>
              <p className="mt-2.5 text-[12px] text-[var(--fs-ink-muted)]">
                {summary.latestGrowthNote ?? 'Single-year comparison'}
              </p>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
