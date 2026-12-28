import { useMemo, useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import { formatDisplayDate, formatFinancialYearDisplay } from '../engine/dates';
import type { AnnualFinancialRecord, NormalizedFiling } from '../engine/types';
import { formatInrCompact } from '../engine/units';
import { Badge } from './Badge';

interface FilingRegisterProps {
  rawFilings: NormalizedFiling[];
  annualSeries: AnnualFinancialRecord[];
}

type SortField = 'filedDate' | 'id' | 'form' | 'financialYear';

function keyValueSummary(f: NormalizedFiling): string {
  switch (f.form) {
    case 'Incorporation':
      return `Capital: ${formatInrCompact(f.capitalInr)} · ${f.directors?.length ?? 0} directors`;
    case 'Accounts':
      return `Rev: ${formatInrCompact(f.revenueInr)} · Profit: ${formatInrCompact(f.profitInr)} (src: ${f.rawUnit ?? '?'})`;
    case 'Annual return':
      return `Shareholders: ${f.shareholders ?? '—'}`;
    case 'Share allotment':
      return `${f.shares?.toLocaleString('en-IN') ?? '—'} shares · Raised ${formatInrCompact(f.raisedInr)}`;
    case 'Loan registered':
    case 'Loan repaid':
      return `${f.lender ?? '—'} · ${formatInrCompact(f.loanAmountInr)}`;
    case 'Director left':
      return `Left: ${f.directorName ?? '—'}`;
    case 'Director joined':
      return `Joined: ${f.directorName ?? '—'}`;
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
      flags.push(<Badge key="dt" tone="navy">DD/MM/YYYY</Badge>);
    }
    if (flags.length === 0) return <span className="text-[11px] text-[#8B95A5]">Clean</span>;
    return <div className="flex flex-wrap gap-1">{flags}</div>;
  };

  return (
    <section
      id="filings"
      aria-labelledby="register-heading"
      className="border-t border-[#E3E0D8] py-10"
    >
      <div className="mb-5">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-[#5A6577] uppercase">
          Complete Source Ledger
        </p>
        <h2
          id="register-heading"
          className="mt-1 font-serif text-[32px] leading-tight text-[#0F1E33]"
        >
          Filing Register
        </h2>
        <p className="mt-1 text-[13.5px] text-[#5A6577]">
          Every raw filing row preserved, including the deduplicated S1081 copy and superseded FY 2021–22 submission.
        </p>
      </div>

      {/* Controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5A6577]"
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
            className="w-full rounded-sm border border-[#DCD8CE] bg-white py-2 pl-9 pr-3 text-xs text-[#0F1E33] placeholder:text-[#7A8596] focus:border-[#0F1E33] focus:outline-none"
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
              className="rounded-sm border border-[#DCD8CE] bg-white px-2.5 py-2 text-xs text-[#0F1E33] focus:border-[#0F1E33] focus:outline-none"
            >
              <option value="all">All filing types</option>
              {formTypes.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#334155]">
            <input
              type="checkbox"
              checked={showDuplicates}
              onChange={(e) => setShowDuplicates(e.target.checked)}
              className="h-3.5 w-3.5 rounded-sm accent-[#0F1E33]"
            />
            Show duplicate rows
          </label>

          <span className="font-mono text-[11px] text-[#5A6577]">
            {rows.length} of {rawFilings.length} rows
          </span>
        </div>
      </div>

      {/* Desktop table */}
      <div className="editorial-card hidden overflow-x-auto rounded-sm md:block">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-[#FAF9F6]">
            <tr className="border-b border-[#E3E0D8] text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('id')}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F1E33]"
                >
                  ID
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('form')}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F1E33]"
                >
                  Type
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('filedDate')}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F1E33]"
                >
                  Filing Date
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('financialYear')}
                  className="inline-flex cursor-pointer items-center gap-1 hover:text-[#0F1E33]"
                >
                  FY
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-4 py-3">Normalized Values</th>
              <th className="px-4 py-3">Flags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE9E2]">
            {rows.map((f) => (
              <tr
                key={`${f.id}-${f.rowIndex}`}
                className={f.isDuplicate ? 'bg-[#FFF8F8] text-[#5A6577]' : 'hover:bg-[#FAF9F6]'}
              >
                <td className="px-4 py-3 font-mono font-medium text-[#0F1E33]">{f.id}</td>
                <td className="px-4 py-3 font-medium text-[#334155]">{f.rawForm}</td>
                <td className="px-4 py-3 whitespace-nowrap text-[#334155]">
                  <div>{f.filedDate ? formatDisplayDate(f.filedDate) : 'Invalid'}</div>
                  {f.dateFormat === 'DD/MM/YYYY' && (
                    <div className="font-mono text-[10px] text-[#5A6577]">
                      raw: {f.filedRaw}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-[#475365]">
                  {f.financialYear ? formatFinancialYearDisplay(f.financialYear) : '—'}
                </td>
                <td className="tabular-nums px-4 py-3 text-[#334155]">
                  {keyValueSummary(f)}
                </td>
                <td className="px-4 py-3">{renderFlags(f)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#5A6577]">
                  No filings match your search or filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile card list (no horizontal scroll!) */}
      <div className="space-y-2.5 md:hidden">
        {rows.map((f) => (
          <article
            key={`m-${f.id}-${f.rowIndex}`}
            className={`rounded-sm border p-3.5 ${
              f.isDuplicate
                ? 'border-[#F1C4C4] bg-[#FFF8F8]'
                : 'editorial-card'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-[#0F1E33]">
                  {f.id}
                </span>
                <span className="ml-2 text-xs font-medium text-[#475365]">
                  {f.rawForm}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#5A6577]">
                {f.financialYear ? formatFinancialYearDisplay(f.financialYear) : 'No FY'}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#334155]">
              {keyValueSummary(f)}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE9E2] pt-2 text-[11px] text-[#5A6577]">
              <span>
                Filed: {f.filedDate ? formatDisplayDate(f.filedDate) : 'Invalid'}
                {f.dateFormat === 'DD/MM/YYYY' ? ` (raw: ${f.filedRaw})` : ''}
              </span>
              {renderFlags(f)}
            </div>
          </article>
        ))}
        {rows.length === 0 && (
          <p className="rounded-sm border border-[#E3E0D8] bg-white p-6 text-center text-xs text-[#5A6577]">
            No filings match your search or filter.
          </p>
        )}
      </div>
    </section>
  );
}
