import { AlertTriangle, Building2, Calendar, FileCheck2, Users } from 'lucide-react';
import { formatDisplayDate, formatFinancialYearDisplay } from '../engine/dates';
import type { AnomalyRecord, CompanyOverview } from '../engine/types';
import { formatInrCompact } from '../engine/units';
import { Badge } from './Badge';

interface CompanyOverviewSectionProps {
  company: CompanyOverview;
  narrativeSummary: string;
  anomalies: AnomalyRecord[];
}

export function CompanyOverviewSection({
  company,
  narrativeSummary,
  anomalies,
}: CompanyOverviewSectionProps) {
  const unresolvedCount = anomalies.filter((a) => a.status === 'unresolved').length;
  const criticalCount = anomalies.filter((a) => a.severity === 'critical').length;

  return (
    <section id="overview" aria-labelledby="company-heading" className="pt-8 pb-6 sm:pt-10">
      {company.isFictional && (
        <div
          role="note"
          className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#E6D2AE] bg-[#FDF6EA] px-4 py-2.5 text-xs text-[#6B3E07]"
        >
          <span className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B76E14]" aria-hidden="true" />
            <span>
              Illustrative fictional dataset: “{company.datasetNote ?? 'This company and every figure are made up.'}”
            </span>
          </span>
          <span className="font-mono text-[11px] text-[#8A5A1B]">
            Source: careers.filesure.in
          </span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone="navy">Private Limited Company</Badge>
            <Badge tone="neutral">MCA-Style Filings Dossier</Badge>
            {company.latestFinancialYear && (
              <Badge tone="green">
                Latest: {formatFinancialYearDisplay(company.latestFinancialYear)}
              </Badge>
            )}
          </div>

          <h1
            id="company-heading"
            className="font-serif text-[38px] leading-[1.06] font-normal tracking-[-0.015em] text-[#0F1E33] sm:text-[48px] lg:text-[54px]"
          >
            {company.name}
          </h1>

          <p className="mt-4 max-w-3xl text-[15px] leading-[1.68] text-[#334155]">
            {narrativeSummary}
          </p>
        </div>

        <div className="lg:col-span-4">
          <div className="editorial-card rounded-sm p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[#ECE9E2] pb-2">
              <span className="text-[11px] font-semibold tracking-[0.08em] text-[#5A6577] uppercase">
                Record Integrity Snapshot
              </span>
              <span className="font-mono text-[11px] text-[#5A6577]">
                {company.totalRawFilings} raw rows
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[11px] text-[#5A6577]">Unique filings</dt>
                <dd className="tabular-nums mt-0.5 text-xl font-semibold text-[#0F1E33]">
                  {company.totalUniqueFilings}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5A6577]">Duplicates removed</dt>
                <dd className="tabular-nums mt-0.5 text-xl font-semibold text-[#165B40]">
                  {company.duplicateCount}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5A6577]">Missing periods</dt>
                <dd className="tabular-nums mt-0.5 text-xl font-semibold text-[#92540A]">
                  {company.missingYears.length}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5A6577]">Unresolved issues</dt>
                <dd className="tabular-nums mt-0.5 text-xl font-semibold text-[#9B2323]">
                  {unresolvedCount}
                  <span className="ml-1 text-[11px] font-normal text-[#5A6577]">
                    ({criticalCount} crit.)
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Corporate fact strip */}
      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#E3E0D8] py-4 sm:grid-cols-3 lg:grid-cols-5">
        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Incorporated
          </dt>
          <dd className="mt-1 text-[14px] font-semibold text-[#0F1E33]">
            {company.incorporationDate ? formatDisplayDate(company.incorporationDate) : '—'}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Initial capital
          </dt>
          <dd className="tabular-nums mt-1 text-[14px] font-semibold text-[#0F1E33]">
            {formatInrCompact(company.initialCapitalInr)}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Initial directors
          </dt>
          <dd className="mt-1 text-[13.5px] font-semibold text-[#0F1E33]">
            {company.initialDirectors.length > 0 ? company.initialDirectors.join(', ') : '—'}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            Reporting period
          </dt>
          <dd className="mt-1 text-[13.5px] font-semibold text-[#0F1E33]">
            {company.reportingRange ?? '—'}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] font-medium tracking-wide text-[#5A6577] uppercase">
            Latest FY
          </dt>
          <dd className="mt-1 text-[14px] font-semibold text-[#0F1E33]">
            {company.latestFinancialYear
              ? formatFinancialYearDisplay(company.latestFinancialYear)
              : '—'}
          </dd>
          {company.currentDirectors.length > 0 && (
            <p className="mt-0.5 text-[11px] text-[#5A6577]">
              Current board: {company.currentDirectors.join(', ')}
            </p>
          )}
        </div>
      </dl>
    </section>
  );
}
