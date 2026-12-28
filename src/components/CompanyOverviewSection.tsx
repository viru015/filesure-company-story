import { ArrowRight, ShieldAlert } from 'lucide-react';
import { formatDisplayDate, formatFinancialYearDisplay } from '../engine/dates';
import type {
  AnnualFinancialRecord,
  AnomalyRecord,
  CompanyOverview,
  FinancialSummary,
} from '../engine/types';
import { formatInrCompact, formatPercent } from '../engine/units';

interface CompanyOverviewSectionProps {
  company: CompanyOverview;
  summary: FinancialSummary;
  annualSeries: AnnualFinancialRecord[];
  narrativeSummary: string;
  anomalies: AnomalyRecord[];
}

export function CompanyOverviewSection({
  company,
  summary,
  annualSeries,
  narrativeSummary,
  anomalies,
}: CompanyOverviewSectionProps) {
  const unresolvedCount = anomalies.filter((a) => a.status === 'unresolved').length;
  const maxRevenue = Math.max(
    ...annualSeries.map((r) => (r.isMissing ? 0 : r.revenueInr ?? 0)),
    1,
  );

  return (
    <section
      id="overview"
      aria-labelledby="company-heading"
      className="pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      <div className="fs-enter grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Left: Editorial headline, narrative & quiet disclosure */}
        <div className="lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-[var(--fs-accent)] uppercase">
              Company Intelligence
            </span>
            <span className="h-3 w-px bg-[var(--fs-border-strong)]" aria-hidden="true" />
            <span className="text-[12px] text-[var(--fs-ink-muted)]">
              MCA-Style Filings Dossier
            </span>
          </div>

          <h1
            id="company-heading"
            className="font-serif text-[42px] leading-[1.03] font-normal tracking-[-0.02em] text-[var(--fs-ink)] sm:text-[56px] lg:text-[64px]"
          >
            {company.name}
          </h1>

          <p className="mt-6 max-w-[60ch] text-[15.5px] leading-[1.7] text-[var(--fs-ink-secondary)] sm:text-[16px]">
            {narrativeSummary}
          </p>

          {/* Subtle fictional dataset disclosure */}
          {company.isFictional && (
            <p
              role="note"
              className="mt-6 flex flex-wrap items-center gap-2 border-l-2 border-[var(--fs-warning-border)] pl-3.5 text-[12.5px] text-[var(--fs-warning)]"
            >
              <span>
                Sample / fictional dataset:{' '}
                <strong className="font-medium">
                  “{company.datasetNote ?? 'This company and every figure are made up.'}”
                </strong>
              </span>
              <span className="font-mono text-[11px] text-[var(--fs-ink-faint)]">
                (careers.filesure.in)
              </span>
            </p>
          )}

          {/* Editorial actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#financials"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--fs-ink)] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2C2A]"
            >
              Explore financials
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="#data-quality"
              className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--fs-border-strong)] bg-white px-4 py-2.5 text-[13px] font-medium text-[var(--fs-ink)] transition-colors hover:border-[var(--fs-ink)]"
            >
              Review {unresolvedCount} unresolved flags
            </a>
          </div>
        </div>

        {/* Right: Bespoke layered financial & integrity dossier card */}
        <div className="lg:col-span-5">
          <div className="fs-card overflow-hidden">
            {/* Top summary header */}
            <div className="border-b border-[var(--fs-border-subtle)] px-6 pt-5 pb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.12em] text-[var(--fs-ink-muted)] uppercase">
                  Financial Snapshot
                </span>
                <span className="font-mono text-[11px] text-[var(--fs-ink-muted)]">
                  {company.latestFinancialYear
                    ? formatFinancialYearDisplay(company.latestFinancialYear)
                    : '—'}
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-4">
                <div>
                  <div className="text-[12px] text-[var(--fs-ink-muted)]">
                    Latest reported revenue
                  </div>
                  <div className="tabular-nums mt-0.5 text-[34px] leading-none font-medium tracking-[-0.025em] text-[var(--fs-ink)]">
                    {formatInrCompact(summary.latestRevenueInr)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] text-[var(--fs-ink-muted)]">Net profit</div>
                  <div
                    className={`tabular-nums mt-0.5 text-[20px] leading-tight font-medium ${
                      summary.latestProfitInr !== null && summary.latestProfitInr < 0
                        ? 'text-[var(--fs-danger)]'
                        : 'text-[var(--fs-accent)]'
                    }`}
                  >
                    {formatInrCompact(summary.latestProfitInr)}
                  </div>
                  <div className="tabular-nums text-[11px] text-[var(--fs-ink-muted)]">
                    {formatPercent(summary.latestProfitMarginPct, 2)} margin
                  </div>
                </div>
              </div>

              {/* Minimal inline trajectory strip */}
              <div
                aria-hidden="true"
                className="mt-5 flex h-14 items-end gap-1.5 border-b border-[var(--fs-border-subtle)] pb-1"
              >
                {annualSeries.map((r) => {
                  if (r.isMissing) {
                    return (
                      <div
                        key={r.financialYear}
                        title={`${formatFinancialYearDisplay(r.financialYear)}: Missing`}
                        className="flex h-full flex-1 flex-col items-center justify-end"
                      >
                        <div className="h-5 w-full rounded-[2px] border border-dashed border-[var(--fs-warning-border)] bg-[var(--fs-warning-soft)]" />
                      </div>
                    );
                  }
                  const pct = Math.max(
                    8,
                    Math.round(((r.revenueInr ?? 0) / maxRevenue) * 100),
                  );
                  const barColor = r.hasSuspectedUnitError
                    ? 'bg-[var(--fs-danger)]'
                    : r.isRevised
                      ? 'bg-[#3C4641]'
                      : r.financialYear === summary.latestYear
                        ? 'bg-[var(--fs-accent)]'
                        : 'bg-[var(--fs-ink)]/80';
                  return (
                    <div
                      key={r.financialYear}
                      title={`${formatFinancialYearDisplay(r.financialYear)}: ${formatInrCompact(r.revenueInr)}`}
                      className="flex h-full flex-1 items-end"
                    >
                      <div
                        className={`w-full rounded-t-[2px] transition-all ${barColor}`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--fs-ink-faint)]">
                <span>
                  {annualSeries[0]
                    ? `FY${String(annualSeries[0].startYear).slice(-2)}–${String(annualSeries[0].startYear + 1).slice(-2)}`
                    : ''}
                </span>
                <span>Gap = missing FY · Red = unit flag</span>
                <span>
                  {annualSeries.length > 0
                    ? `FY${String(annualSeries[annualSeries.length - 1].startYear).slice(-2)}–${String(annualSeries[annualSeries.length - 1].startYear + 1).slice(-2)}`
                    : ''}
                </span>
              </div>
            </div>

            {/* Bottom audit integrity bar */}
            <dl className="grid grid-cols-3 divide-x divide-[var(--fs-border-subtle)] bg-[var(--fs-bg)]/60 px-2 py-3.5 text-center">
              <div className="px-2">
                <dt className="text-[10.5px] text-[var(--fs-ink-muted)]">Unique filings</dt>
                <dd className="tabular-nums mt-0.5 text-[16px] font-semibold text-[var(--fs-ink)]">
                  {company.totalUniqueFilings}
                </dd>
              </div>
              <div className="px-2">
                <dt className="text-[10.5px] text-[var(--fs-ink-muted)]">Duplicates cut</dt>
                <dd className="tabular-nums mt-0.5 text-[16px] font-semibold text-[var(--fs-accent)]">
                  {company.duplicateCount}
                </dd>
              </div>
              <div className="px-2">
                <dt className="text-[10.5px] text-[var(--fs-ink-muted)]">Unresolved</dt>
                <dd className="tabular-nums mt-0.5 inline-flex items-center gap-1 text-[16px] font-semibold text-[var(--fs-danger)]">
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  {unresolvedCount}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Clean horizontal corporate metadata ledger */}
      <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-5 border-y border-[var(--fs-border)] py-5 sm:grid-cols-3 lg:grid-cols-5">
        <div>
          <dt className="text-[11px] font-medium tracking-[0.06em] text-[var(--fs-ink-muted)] uppercase">
            Incorporated
          </dt>
          <dd className="mt-1 text-[14px] font-medium text-[var(--fs-ink)]">
            {company.incorporationDate ? formatDisplayDate(company.incorporationDate) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-medium tracking-[0.06em] text-[var(--fs-ink-muted)] uppercase">
            Starting Capital
          </dt>
          <dd className="tabular-nums mt-1 text-[14px] font-medium text-[var(--fs-ink)]">
            {formatInrCompact(company.initialCapitalInr)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-medium tracking-[0.06em] text-[var(--fs-ink-muted)] uppercase">
            Founding Directors
          </dt>
          <dd className="mt-1 text-[13.5px] font-medium text-[var(--fs-ink)]">
            {company.initialDirectors.length > 0 ? company.initialDirectors.join(', ') : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-medium tracking-[0.06em] text-[var(--fs-ink-muted)] uppercase">
            Current Board
          </dt>
          <dd className="mt-1 text-[13.5px] font-medium text-[var(--fs-ink)]">
            {company.currentDirectors.length > 0 ? company.currentDirectors.join(', ') : '—'}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-[11px] font-medium tracking-[0.06em] text-[var(--fs-ink-muted)] uppercase">
            Reporting Span
          </dt>
          <dd className="mt-1 text-[13.5px] font-medium text-[var(--fs-ink)]">
            {company.reportingRange ?? '—'}
          </dd>
        </div>
      </dl>
    </section>
  );
}
