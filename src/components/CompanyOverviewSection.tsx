import { CheckCircle2, ChevronRight, AlertTriangle } from 'lucide-react';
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
  const dedupAnomaly = anomalies.find(
    (a) => a.category === 'Data Integrity' && a.status === 'resolved' && a.affectedFilingIds.length > 0,
  );
  const unitAnomaly = anomalies.find(
    (a) => a.severity === 'critical' && a.category === 'Unit & Scale' && a.affectedFilingIds.length > 0,
  );
  const firstFyShort = annualSeries[0]
    ? `FY${String(annualSeries[0].startYear).slice(-2)}–${String(annualSeries[0].startYear + 1).slice(-2)}`
    : '';
  const lastFyShort = annualSeries.length > 0
    ? `FY${String(annualSeries[annualSeries.length - 1].startYear).slice(-2)}–${String(annualSeries[annualSeries.length - 1].startYear + 1).slice(-2)}`
    : '';

  return (
    <section
      id="overview"
      aria-labelledby="company-heading"
      className="seq-hero-canvas border-b border-[#E5E7EB]"
    >
      {/* Ambient soft blue/lavender glow + rising dotted particles */}
      <div className="seq-hero-wash" aria-hidden="true" />
      <div className="seq-hero-dots-left" aria-hidden="true" />
      <div className="seq-hero-dots-right" aria-hidden="true" />

      <div className="fs-enter relative z-10 mx-auto flex max-w-[1160px] flex-col items-center px-5 pt-16 pb-14 text-center sm:px-8 sm:pt-24 sm:pb-20">
        {/* Uppercase sans eyebrow */}
        <p className="text-[12px] font-medium tracking-[0.1em] text-[#4A5565] uppercase">
          Company Intelligence · MCA-Style Filings Dossier
        </p>

        {/* Centered light-weight 64px serif headline */}
        <h1
          id="company-heading"
          className="mt-5 max-w-[20ch] font-serif text-[46px] leading-[1.03] font-light tracking-[-0.02em] text-[#0D0D0E] sm:text-[62px] lg:text-[72px]"
        >
          {company.name}
        </h1>

        {/* Concise centered subheadline */}
        <p className="mt-6 max-w-[62ch] text-[16px] leading-[1.6] font-light text-[#4A5565] sm:text-[18px]">
          {narrativeSummary}
        </p>

        {/* Centered Sequence CTA pair */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <a href="#financials" className="seq-btn-primary h-[42px] px-5">
            Explore financials
          </a>
          <a
            href="#data-quality"
            className="inline-flex items-center gap-1 px-3 py-2 text-[14px] font-medium text-[#0D0D0E] transition-opacity hover:opacity-70"
          >
            Inspect {unresolvedCount} unresolved flags
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Lower hero ambient stage with floating micro-pills + compact snapshot card */}
        <div className="relative mt-14 w-full max-w-[920px]">
          {/* Subtle floating pills derived from actual anomalies */}
          {dedupAnomaly && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 left-2 hidden items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[11.5px] font-medium text-[#007956] shadow-sm md:inline-flex"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {dedupAnomaly.affectedFilingIds[0]} deduplicated
            </div>
          )}
          {unitAnomaly && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 right-2 hidden items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-[11.5px] font-medium text-[#B91C1C] shadow-sm md:inline-flex"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {unitAnomaly.affectedFilingIds[0]} unit flag · unresolved
            </div>
          )}

          {/* Crisp white floating Financial Snapshot preview card */}
          <div className="mx-auto max-w-[680px] rounded-[20px] border border-black/[0.08] bg-white/95 p-5 text-left shadow-[0_20px_50px_rgba(15,23,42,0.07),0_2px_8px_rgba(15,23,42,0.03)] backdrop-blur-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F4F6] pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#4F39F6]" aria-hidden="true" />
                <span className="text-[12px] font-medium text-[#0D0D0E]">
                  Verified Snapshot
                </span>
                <span className="text-[12px] text-[#99A1AF]">
                  · {company.latestFinancialYear
                    ? formatFinancialYearDisplay(company.latestFinancialYear)
                    : '—'}
                </span>
              </div>
              <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-medium text-[#B45309]">
                Fictional Dataset
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5">
                <div className="text-[11.5px] text-[#6B7280]">
                  {summary.latestYear
                    ? `${formatFinancialYearDisplay(summary.latestYear)} Revenue`
                    : 'Latest Revenue'}
                </div>
                <div className="tabular-nums mt-0.5 text-[30px] leading-none font-light tracking-[-0.03em] text-[#0D0D0E]">
                  {formatInrCompact(summary.latestRevenueInr)}
                </div>
                <div className="mt-2 flex items-center gap-2 text-[12px]">
                  <span className="font-medium text-[#007956]">
                    {formatInrCompact(summary.latestProfitInr)} profit
                  </span>
                  <span className="text-[#99A1AF]">·</span>
                  <span className="tabular-nums text-[#4A5565]">
                    {formatPercent(summary.latestProfitMarginPct, 2)} margin
                  </span>
                </div>
              </div>

              <div className="sm:col-span-7">
                <div
                  aria-hidden="true"
                  className="flex h-14 items-end gap-1.5 border-b border-[#E5E7EB] pb-1"
                >
                  {annualSeries.map((r) => {
                    if (r.isMissing) {
                      return (
                        <div
                          key={r.financialYear}
                          title={`${formatFinancialYearDisplay(r.financialYear)}: Missing`}
                          className="flex h-full flex-1 items-end"
                        >
                          <div className="h-5 w-full rounded-[3px] border border-dashed border-[#FCD34D] bg-[#FFFBEB]" />
                        </div>
                      );
                    }
                    const pct = Math.max(
                      10,
                      Math.round(((r.revenueInr ?? 0) / maxRevenue) * 100),
                    );
                    const color = r.hasSuspectedUnitError
                      ? 'bg-[#EF4444]'
                      : r.financialYear === summary.latestYear
                        ? 'bg-[#4F39F6]'
                        : 'bg-[#0D0D0E]';
                    return (
                      <div
                        key={r.financialYear}
                        title={`${formatFinancialYearDisplay(r.financialYear)}: ${formatInrCompact(r.revenueInr)}`}
                        className="flex h-full flex-1 items-end"
                      >
                        <div
                          className={`w-full rounded-t-[3px] ${color}`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#99A1AF]">
                  <span>{firstFyShort}</span>
                  <span>Gap = missing FY · Red = unit flag</span>
                  <span>{lastFyShort}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom full-width corporate metadata strip (echoing Sequence's logo marquee bar) */}
      <div className="relative z-10 border-t border-[#E5E7EB] bg-white/90 backdrop-blur-sm">
        <dl className="mx-auto grid max-w-[1200px] grid-cols-2 divide-x divide-[#F3F4F6] px-4 py-5 text-center sm:grid-cols-3 lg:grid-cols-5">
          <div className="px-3 py-1">
            <dt className="text-[10.5px] font-medium tracking-[0.08em] text-[#99A1AF] uppercase">
              Incorporated
            </dt>
            <dd className="mt-1 text-[13.5px] font-medium text-[#0D0D0E]">
              {company.incorporationDate ? formatDisplayDate(company.incorporationDate) : '—'}
            </dd>
          </div>
          <div className="px-3 py-1">
            <dt className="text-[10.5px] font-medium tracking-[0.08em] text-[#99A1AF] uppercase">
              Starting Capital
            </dt>
            <dd className="tabular-nums mt-1 text-[13.5px] font-medium text-[#0D0D0E]">
              {formatInrCompact(company.initialCapitalInr)}
            </dd>
          </div>
          <div className="px-3 py-1">
            <dt className="text-[10.5px] font-medium tracking-[0.08em] text-[#99A1AF] uppercase">
              Founding Directors
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-[#0D0D0E]">
              {company.initialDirectors.length > 0 ? company.initialDirectors.join(', ') : '—'}
            </dd>
          </div>
          <div className="px-3 py-1">
            <dt className="text-[10.5px] font-medium tracking-[0.08em] text-[#99A1AF] uppercase">
              Current Board
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-[#0D0D0E]">
              {company.currentDirectors.length > 0 ? company.currentDirectors.join(', ') : '—'}
            </dd>
          </div>
          <div className="col-span-2 px-3 py-1 sm:col-span-1">
            <dt className="text-[10.5px] font-medium tracking-[0.08em] text-[#99A1AF] uppercase">
              Reporting Span
            </dt>
            <dd className="mt-1 text-[13px] font-medium text-[#0D0D0E]">
              {company.reportingRange ?? '—'}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
