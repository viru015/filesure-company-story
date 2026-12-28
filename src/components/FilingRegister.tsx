import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { formatDisplayDate, formatFinancialYearDisplay } from '../engine/dates';
import type { AnnualFinancialRecord, NormalizedFiling } from '../engine/types';
import { formatExactInr, formatInrCompact } from '../engine/units';
import { Badge } from './Badge';
import { SectionHeading } from './SectionHeading';

interface FilingRegisterProps {
  rawFilings: NormalizedFiling[];
  annualSeries: AnnualFinancialRecord[];
}

type SortField = 'filedDate' | 'id' | 'form' | 'financialYear';

function keyValueSummary(f: NormalizedFiling): string {
  switch (f.form) {
    case 'Incorporation':
      return `Capital ${formatInrCompact(f.capitalInr)} · ${f.directors?.length ?? 0} directors`;
    case 'Accounts':
      return `Rev ${formatInrCompact(f.revenueInr)} · Profit ${formatInrCompact(f.profitInr)} (${f.rawUnit ?? '?'})`;
    case 'Annual return':
      return `Shareholders: ${f.shareholders ?? '—'}`;
    case 'Share allotment':
      return `${f.shares?.toLocaleString('en-IN') ?? '—'} shares · Raised ${formatInrCompact(f.raisedInr)}`;
    case 'Loan registered':
    case 'Loan repaid':
      return `${f.lender ?? '—'} · ${formatInrCompact(f.loanAmountInr)}`;
    case 'Director left':
      return `Resigned: ${f.directorName ?? '—'}`;
    case 'Director joined':
      return `Appointed: ${f.directorName ?? '—'}`;
    default:
      return f.rawForm;
  }
}

export function FilingRegister({ rawFilings, annualSeries }: FilingRegisterProps) {
  const [query, setQuery] = useState('');
  const [formFilter, setFormFilter] = useState('all');
  const [showDuplicates, setShowDuplicates] = useState(true);
  const [sortField, setSortField] = useState<SortField>('filedDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const unitFlagIds = useMemo(
    () =>
      new Set(
        annualSeries
          .filter((r) => r.hasSuspectedUnitError && r.primaryFiling)
          .map((r) => r.primaryFiling!.id),
      ),
    [annualSeries],
  );

  const formTypes = useMemo(() => {
    return [...new Set(rawFilings.map((f) => f.rawForm))].sort();
  }, [rawFilings]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = rawFilings.filter((f) => {
      if (!showDuplicates && f.isDuplicate) return false;
      if (formFilter !== 'all' && f.rawForm !== formFilter) return false;
      if (!q) return true;
      const haystack = [
        f.id,
        f.rawForm,
        f.filedRaw,
        f.filedDate ?? '',
        f.financialYear ?? '',
        f.lender ?? '',
        f.directorName ?? '',
        ...(f.directors ?? []),
        f.note ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'filedDate') {
        cmp = (a.filedDate ?? '9999-99-99').localeCompare(b.filedDate ?? '9999-99-99');
      } else if (sortField === 'id') {
        cmp = a.id.localeCompare(b.id);
      } else if (sortField === 'form') {
        cmp = a.rawForm.localeCompare(b.rawForm);
      } else if (sortField === 'financialYear') {
        cmp = (a.financialYear ?? '9999').localeCompare(b.financialYear ?? '9999');
      }
      if (cmp === 0) cmp = a.rowIndex - b.rowIndex;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rawFilings, query, formFilter, showDuplicates, sortField, sortDir]);

  const renderFlags = (f: NormalizedFiling) => {
    const flags: React.ReactNode[] = [];
    if (f.isDuplicate) flags.push(<Badge key="dup" tone="red">Duplicate</Badge>);
    if (f.isRevised) flags.push(<Badge key="rev" tone="amber">Revised</Badge>);
    if (f.isSuperseded) flags.push(<Badge key="sup" tone="neutral">Superseded</Badge>);
    if (unitFlagIds.has(f.id) && !f.isDuplicate) {
      flags.push(<Badge key="unit" tone="red">Unit Flag</Badge>);
    }
    if (f.dateFormat === 'DD/MM/YYYY') {
      flags.push(<Badge key="dt" tone="indigo">DD/MM/YYYY</Badge>);
    }
    if (flags.length === 0) {
      return <span className="text-[11px] text-[#99A1AF]">Clean</span>;
    }
    return <div className="flex flex-wrap gap-1">{flags}</div>;
  };

  return (
    <section
      id="filings"
      aria-labelledby="register-heading"
      className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24"
    >
      <SectionHeading
        id="register-heading"
        eyebrow="Source Ledger"
        title="Filing Explorer"
        description="Every raw row from the source extract is preserved—including duplicate S1081 and superseded FY 2021–22. Expand any row to verify raw strings and exact INR conversions."
      />

      {/* Controls */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#99A1AF]"
            aria-hidden="true"
          />
          <label htmlFor="filing-search" className="sr-only">
            Search filings
          </label>
          <input
            id="filing-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, form, person, FY..."
            className="w-full rounded-full border border-[#E5E7EB] bg-white py-2 pl-9 pr-4 text-[12.5px] text-[#0D0D0E] placeholder:text-[#99A1AF] focus:border-[#4F39F6] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="form-type-filter" className="sr-only">
              Filter by filing type
            </label>
            <select
              id="form-type-filter"
              value={formFilter}
              onChange={(e) => setFormFilter(e.target.value)}
              className="rounded-full border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12.5px] text-[#0D0D0E] focus:border-[#4F39F6] focus:outline-none"
            >
              <option value="all">All filing types</option>
              {formTypes.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-[#4A5565]">
            <input
              type="checkbox"
              checked={showDuplicates}
              onChange={(e) => setShowDuplicates(e.target.checked)}
              className="h-3.5 w-3.5 rounded-[4px] accent-[#0D0D0E]"
            />
            Show duplicate rows
          </label>

          <span className="font-mono text-[11px] text-[#99A1AF]">
            {rows.length} / {rawFilings.length} rows
          </span>
        </div>
      </div>

      {/* Desktop ledger */}
      <div className="hidden overflow-hidden rounded-[20px] border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[10.5px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                <th
                  className="px-4 py-3.5"
                  aria-sort={
                    sortField === 'id'
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort('id')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0D0D0E]"
                  >
                    ID
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th
                  className="px-4 py-3.5"
                  aria-sort={
                    sortField === 'form'
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort('form')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0D0D0E]"
                  >
                    Type
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th
                  className="px-4 py-3.5"
                  aria-sort={
                    sortField === 'filedDate'
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort('filedDate')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0D0D0E]"
                  >
                    Filing Date
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th
                  className="px-4 py-3.5"
                  aria-sort={
                    sortField === 'financialYear'
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort('financialYear')}
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0D0D0E]"
                  >
                    FY
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3.5">Normalized Values</th>
                <th className="px-4 py-3.5">Flags</th>
                <th className="w-10 px-3 py-3.5" aria-label="Details" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {rows.map((f) => {
                const isOpen = expandedRow === f.rowIndex;
                return (
                  <React.Fragment key={`${f.id}-${f.rowIndex}`}>
                    <tr
                      className={`transition-colors ${
                        f.isDuplicate
                          ? 'bg-[#FEF2F2]/45 text-[#6B7280]'
                          : 'hover:bg-[#F9FAFB]'
                      }`}
                    >
                      <td className="px-4 py-3.5 font-mono font-medium text-[#0D0D0E]">
                        {f.id}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#364153]">
                        {f.rawForm}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-[#364153]">
                        <div>{f.filedDate ? formatDisplayDate(f.filedDate) : 'Invalid'}</div>
                        {f.dateFormat === 'DD/MM/YYYY' && (
                          <div className="font-mono text-[10px] text-[#99A1AF]">
                            raw: {f.filedRaw}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono text-[11px] text-[#6B7280]">
                        {f.financialYear ? formatFinancialYearDisplay(f.financialYear) : '—'}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-[#364153]">
                        {keyValueSummary(f)}
                      </td>
                      <td className="px-4 py-3.5">{renderFlags(f)}</td>
                      <td className="px-3 py-3.5 text-right">
                        <button
                          type="button"
                          aria-label={`Toggle details for filing ${f.id}`}
                          aria-expanded={isOpen}
                          onClick={() => setExpandedRow(isOpen ? null : f.rowIndex)}
                          className="cursor-pointer rounded-[6px] p-1 text-[#99A1AF] hover:bg-[#F3F4F6] hover:text-[#0D0D0E]"
                        >
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-[#F9FAFB]">
                        <td
                          colSpan={7}
                          className="px-4 py-3.5 text-[12px] text-[#4A5565]"
                        >
                          <div className="grid gap-3 sm:grid-cols-4">
                            <div>
                              <span className="text-[10px] font-semibold tracking-wide text-[#99A1AF] uppercase">
                                Raw date string
                              </span>
                              <div className="mt-0.5 font-mono text-[11.5px] text-[#0D0D0E]">
                                {f.filedRaw || '—'} ({f.dateFormat})
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold tracking-wide text-[#99A1AF] uppercase">
                                Source unit / note
                              </span>
                              <div className="mt-0.5 font-mono text-[11.5px] text-[#0D0D0E]">
                                {f.rawUnit ?? '—'} {f.note ? `· "${f.note}"` : ''}
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold tracking-wide text-[#99A1AF] uppercase">
                                Exact INR revenue / profit
                              </span>
                              <div className="tabular-nums mt-0.5 font-mono text-[11.5px] text-[#0D0D0E]">
                                {f.form === 'Accounts'
                                  ? `${formatExactInr(f.revenueInr)} / ${formatExactInr(f.profitInr)}`
                                  : '—'}
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] font-semibold tracking-wide text-[#99A1AF] uppercase">
                                Audit linkage
                              </span>
                              <div className="mt-0.5 text-[11.5px] text-[#0D0D0E]">
                                {f.isDuplicate
                                  ? `Duplicate of row #${(f.duplicateOfIndex ?? 0) + 1}`
                                  : f.isRevised
                                    ? `Supersedes ${f.supersedesIds.join(', ')}`
                                    : f.isSuperseded
                                      ? `Superseded by ${f.supersededById}`
                                      : 'Primary record'}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#6B7280]">
                    No filings match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {rows.map((f) => (
          <article
            key={`m-${f.id}-${f.rowIndex}`}
            className={`rounded-[16px] border p-4 ${
              f.isDuplicate
                ? 'border-[#FECACA] bg-[#FEF2F2]/50'
                : 'border-[#E5E7EB] bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[12.5px] font-semibold text-[#0D0D0E]">
                  {f.id}
                </span>
                <span className="ml-2 text-[12px] font-medium text-[#4A5565]">
                  {f.rawForm}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#99A1AF]">
                {f.financialYear ? formatFinancialYearDisplay(f.financialYear) : 'No FY'}
              </span>
            </div>
            <p className="mt-2 text-[12.5px] text-[#364153]">{keyValueSummary(f)}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3F4F6] pt-2.5 text-[11px] text-[#6B7280]">
              <span>
                Filed: {f.filedDate ? formatDisplayDate(f.filedDate) : 'Invalid'}
                {f.dateFormat === 'DD/MM/YYYY' ? ` (raw: ${f.filedRaw})` : ''}
              </span>
              {renderFlags(f)}
            </div>
          </article>
        ))}
        {rows.length === 0 && (
          <p className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 text-center text-[12.5px] text-[#6B7280]">
            No filings match your search or filter.
          </p>
        )}
      </div>
    </section>
  );
}
