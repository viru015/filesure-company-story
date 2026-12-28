import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Table as TableIcon } from 'lucide-react';
import { formatFinancialYearDisplay } from '../engine/dates';
import type { AnnualFinancialRecord } from '../engine/types';
import { formatExactInr, formatInrCompact, formatPercent } from '../engine/units';
import { Badge } from './Badge';

interface FinancialChartProps {
  annualSeries: AnnualFinancialRecord[];
}

type ChartMode = 'both' | 'profit';

interface ChartDatum {
  fyKey: string;
  label: string;
  fullLabel: string;
  revenueCr: number | null;
  profitCr: number | null;
  revenueInr: number | null;
  profitInr: number | null;
  marginPct: number | null;
  isMissing: boolean;
  isRevised: boolean;
  hasSuspectedUnitError: boolean;
  filingId: string | null;
  rawUnit: string | null;
  skipsMissing: boolean;
  skippedYears: string[];
  revPctChange: number | null;
  revNote: string | null;
  originalRevInr: number | null;
  originalProfInr: number | null;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;

  return (
    <div className="max-w-[280px] rounded-[8px] border border-[var(--fs-border-strong)] bg-white p-3.5 text-[12px] shadow-[var(--fs-shadow-md)]">
      <div className="mb-2 flex items-center justify-between gap-3 border-b border-[var(--fs-border-subtle)] pb-2">
        <span className="font-semibold text-[var(--fs-ink)]">{d.fullLabel}</span>
        {d.filingId && (
          <span className="font-mono text-[10.5px] text-[var(--fs-ink-muted)]">
            {d.filingId}
          </span>
        )}
      </div>

      {d.isMissing ? (
        <p className="leading-relaxed text-[var(--fs-warning)]">
          No Accounts or Annual return filing on record. Rendered as a gap — never zero.
        </p>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-5">
            <span className="text-[var(--fs-ink-muted)]">Revenue</span>
            <span className="tabular-nums font-semibold text-[var(--fs-ink)]">
              {formatInrCompact(d.revenueInr)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[var(--fs-ink-muted)]">Net profit</span>
            <span
              className={`tabular-nums font-semibold ${
                d.profitInr !== null && d.profitInr < 0
                  ? 'text-[var(--fs-danger)]'
                  : 'text-[var(--fs-accent)]'
              }`}
            >
              {formatInrCompact(d.profitInr)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[var(--fs-ink-muted)]">Profit margin</span>
            <span className="tabular-nums font-medium text-[var(--fs-ink-secondary)]">
              {formatPercent(d.marginPct, 2)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[var(--fs-ink-muted)]">Filed unit</span>
            <span className="font-mono text-[11px] text-[var(--fs-ink-secondary)]">
              {d.rawUnit ?? 'unknown'}
            </span>
          </div>

          {d.isRevised && d.originalRevInr !== null && (
            <div className="mt-2 rounded-[5px] bg-[var(--fs-warning-soft)] px-2.5 py-1.5 text-[11px] text-[var(--fs-warning)]">
              Revised filing (orig. {formatInrCompact(d.originalRevInr)} rev /{' '}
              {formatInrCompact(d.originalProfInr)} profit)
            </div>
          )}

          {d.hasSuspectedUnitError && (
            <div className="mt-2 rounded-[5px] bg-[var(--fs-danger-soft)] px-2.5 py-1.5 text-[11px] text-[var(--fs-danger)]">
              Suspected unit-label error: filed in “{d.rawUnit}” (100× lower than adjacent years).
            </div>
          )}

          {d.skipsMissing && (
            <div className="mt-2 rounded-[5px] bg-[var(--fs-bg-subtle)] px-2.5 py-1.5 text-[11px] text-[var(--fs-ink-secondary)]">
              Comparison skips missing{' '}
              {d.skippedYears.map(formatFinancialYearDisplay).join(', ')}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FinancialChart({ annualSeries }: FinancialChartProps) {
  const [mode, setMode] = useState<ChartMode>('both');
  const [showTable, setShowTable] = useState(false);
  const [selectedFy, setSelectedFy] = useState<string>(
    annualSeries[annualSeries.length - 1]?.financialYear ?? '',
  );

  const data: ChartDatum[] = annualSeries.map((rec) => {
    const shortFy = rec.financialYear.replace('20', '’');
    const orig = rec.supersededFilings[0] ?? null;
    return {
      fyKey: rec.financialYear,
      label: rec.isMissing
        ? `${shortFy}*`
        : rec.hasSuspectedUnitError
          ? `${shortFy}!`
          : rec.isRevised
            ? `${shortFy}R`
            : shortFy,
      fullLabel: formatFinancialYearDisplay(rec.financialYear),
      revenueCr:
        rec.isMissing || rec.revenueInr === null ? null : rec.revenueInr / 10_000_000,
      profitCr:
        rec.isMissing || rec.profitInr === null ? null : rec.profitInr / 10_000_000,
      revenueInr: rec.revenueInr,
      profitInr: rec.profitInr,
      marginPct: rec.profitMarginPct,
      isMissing: rec.isMissing,
      isRevised: rec.isRevised,
      hasSuspectedUnitError: rec.hasSuspectedUnitError,
      filingId: rec.primaryFiling?.id ?? null,
      rawUnit: rec.primaryFiling?.rawUnit ?? null,
      skipsMissing: rec.comparison.skipsMissingPeriod,
      skippedYears: rec.comparison.skippedYears,
      revPctChange: rec.comparison.revenuePctChange,
      revNote: rec.comparison.revenueNote,
      originalRevInr: orig?.revenueInr ?? null,
      originalProfInr: orig?.profitInr ?? null,
    };
  });

  const activeRecord =
    annualSeries.find((r) => r.financialYear === selectedFy) ??
    annualSeries[annualSeries.length - 1] ??
    null;

  const revisedRecord = annualSeries.find(
    (r) => r.isRevised && r.supersededFilings.length > 0,
  );
  const unitErrorRecord = annualSeries.find((r) => r.hasSuspectedUnitError);

  return (
    <section aria-labelledby="chart-heading" className="pb-16 sm:pb-24">
      <div className="fs-card p-5 sm:p-8">
        {/* Top bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h3
              id="chart-heading"
              className="font-serif text-[28px] leading-tight text-[var(--fs-ink)]"
            >
              Revenue &amp; Net Profit Trajectory
            </h3>
            <p className="mt-1 text-[12.5px] text-[var(--fs-ink-muted)]">
              Normalized to ₹ Crore · Missing periods remain empty gaps, never zero
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Chart series mode"
              className="inline-flex rounded-[6px] border border-[var(--fs-border)] bg-[var(--fs-bg)] p-0.5 text-[12px] font-medium"
            >
              <button
                type="button"
                onClick={() => setMode('both')}
                aria-pressed={mode === 'both'}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 transition-colors ${
                  mode === 'both'
                    ? 'bg-[var(--fs-ink)] text-white'
                    : 'text-[var(--fs-ink-muted)] hover:text-[var(--fs-ink)]'
                }`}
              >
                Revenue &amp; Profit
              </button>
              <button
                type="button"
                onClick={() => setMode('profit')}
                aria-pressed={mode === 'profit'}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 transition-colors ${
                  mode === 'profit'
                    ? 'bg-[var(--fs-ink)] text-white'
                    : 'text-[var(--fs-ink-muted)] hover:text-[var(--fs-ink)]'
                }`}
              >
                Profit / Loss Focus
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              aria-expanded={showTable}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--fs-border)] bg-white px-3 py-1.5 text-[12px] font-medium text-[var(--fs-ink-secondary)] transition-colors hover:border-[var(--fs-border-strong)] hover:text-[var(--fs-ink)]"
            >
              <TableIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {showTable ? 'Hide table' : 'Data table'}
            </button>
          </div>
        </div>

        {/* Chart */}
        <figure
          aria-label="Bar chart of Tarangini Packaging annual revenue and net profit in INR crores from FY 2016-17 to FY 2024-25"
          className="w-full"
        >
          <div className="h-[300px] w-full sm:h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                barGap={5}
              >
                <CartesianGrid
                  strokeDasharray="2 4"
                  stroke="#E8E6DF"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#4A4D49', fontSize: 11 }}
                  axisLine={{ stroke: '#D3D0C5' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6C706A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v: number) =>
                    `₹${v.toFixed(mode === 'profit' ? 1 : 0)}`
                  }
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(24,25,24,0.03)' }}
                />
                <ReferenceLine y={0} stroke="#181918" strokeWidth={1} />

                {mode === 'both' && (
                  <Bar
                    dataKey="revenueCr"
                    name="Revenue (₹ Cr)"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={40}
                  >
                    {data.map((entry) => (
                      <Cell
                        key={`rev-${entry.fyKey}`}
                        fill={
                          entry.hasSuspectedUnitError
                            ? '#A32626'
                            : entry.isRevised
                              ? '#3E4641'
                              : '#181918'
                        }
                        fillOpacity={entry.fyKey === selectedFy ? 1 : 0.85}
                      />
                    ))}
                  </Bar>
                )}

                <Bar
                  dataKey="profitCr"
                  name="Net Profit (₹ Cr)"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={mode === 'profit' ? 48 : 28}
                >
                  {data.map((entry) => (
                    <Cell
                      key={`prof-${entry.fyKey}`}
                      fill={
                        entry.profitCr !== null && entry.profitCr < 0
                          ? '#A32626'
                          : '#0D6E59'
                      }
                      fillOpacity={entry.fyKey === selectedFy ? 1 : 0.88}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Minimal legend */}
          <figcaption className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--fs-border-subtle)] pt-3.5 text-[11.5px] text-[var(--fs-ink-muted)]">
            {mode === 'both' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--fs-ink)]" />
                Revenue (₹ Cr)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--fs-accent)]" />
              Positive Profit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--fs-danger)]" />
              Net Loss / Unit Flag
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--fs-warning)]">
              <strong>*</strong> Missing FY (no bar)
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--fs-ink-secondary)]">
              <strong>R</strong> Revised accounts
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--fs-danger)]">
              <strong>!</strong> Suspected unit error
            </span>
          </figcaption>
        </figure>

        {/* Interactive FY Inspector */}
        {activeRecord && (
          <div className="mt-6 rounded-[8px] border border-[var(--fs-border)] bg-[var(--fs-bg)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <span className="text-[11px] font-semibold tracking-[0.1em] text-[var(--fs-ink-muted)] uppercase">
                Inspect Financial Year
              </span>
              <div
                role="tablist"
                aria-label="Select financial year to inspect"
                className="flex flex-wrap gap-1"
              >
                {annualSeries.map((rec) => {
                  const selected = rec.financialYear === activeRecord.financialYear;
                  return (
                    <button
                      key={rec.financialYear}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setSelectedFy(rec.financialYear)}
                      className={`cursor-pointer rounded-[4px] border px-2 py-1 font-mono text-[10.5px] transition-colors ${
                        selected
                          ? 'border-[var(--fs-ink)] bg-[var(--fs-ink)] text-white'
                          : rec.isMissing
                            ? 'border-dashed border-[var(--fs-warning-border)] bg-[var(--fs-warning-soft)] text-[var(--fs-warning)] hover:border-[var(--fs-warning)]'
                            : rec.hasSuspectedUnitError
                              ? 'border-[var(--fs-danger-border)] bg-[var(--fs-danger-soft)] text-[var(--fs-danger)]'
                              : 'border-[var(--fs-border)] bg-white text-[var(--fs-ink-secondary)] hover:border-[var(--fs-border-strong)]'
                      }`}
                    >
                      {rec.financialYear}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 border-t border-[var(--fs-border)] pt-3.5 sm:grid-cols-4">
              <div>
                <div className="text-[11px] text-[var(--fs-ink-muted)]">Selected period</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[14px] font-semibold text-[var(--fs-ink)]">
                  <span>{formatFinancialYearDisplay(activeRecord.financialYear)}</span>
                  {activeRecord.isMissing && <Badge tone="amber">Missing</Badge>}
                  {activeRecord.isRevised && <Badge tone="amber">Revised</Badge>}
                  {activeRecord.hasSuspectedUnitError && <Badge tone="red">Unit Flag</Badge>}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--fs-ink-faint)]">
                  {activeRecord.primaryFiling
                    ? `Filing #${activeRecord.primaryFiling.id} · ${activeRecord.primaryFiling.rawUnit}`
                    : 'No filing on record'}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[var(--fs-ink-muted)]">Revenue (exact INR)</div>
                <div className="tabular-nums mt-0.5 text-[15px] font-semibold text-[var(--fs-ink)]">
                  {activeRecord.isMissing ? '—' : formatExactInr(activeRecord.revenueInr)}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[var(--fs-ink-muted)]">Profit (exact INR)</div>
                <div
                  className={`tabular-nums mt-0.5 text-[15px] font-semibold ${
                    activeRecord.profitInr !== null && activeRecord.profitInr < 0
                      ? 'text-[var(--fs-danger)]'
                      : 'text-[var(--fs-accent)]'
                  }`}
                >
                  {activeRecord.isMissing ? '—' : formatExactInr(activeRecord.profitInr)}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[var(--fs-ink-muted)]">Margin &amp; YoY</div>
                <div className="tabular-nums mt-0.5 text-[14px] font-medium text-[var(--fs-ink)]">
                  {activeRecord.isMissing
                    ? '—'
                    : `${formatPercent(activeRecord.profitMarginPct, 2)} margin`}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--fs-ink-muted)]">
                  {activeRecord.isMissing
                    ? 'Not treated as zero'
                    : activeRecord.comparison.revenuePctChange !== null
                      ? `${formatPercent(activeRecord.comparison.revenuePctChange, 1, true)} vs ${formatFinancialYearDisplay(activeRecord.comparison.previousYear)}${activeRecord.comparison.skipsMissingPeriod ? ' (skips missing FY)' : ''}`
                      : activeRecord.comparison.revenueNote ?? 'Initial reported period'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contextual audit callouts */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {unitErrorRecord && unitErrorRecord.primaryFiling && (
            <div className="flex items-start gap-3 rounded-[8px] border border-[var(--fs-danger-border)] bg-[var(--fs-danger-soft)] p-4 text-[12.5px] leading-relaxed text-[#7D1D1D]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fs-danger)]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-[var(--fs-danger)]">
                  Why is {formatFinancialYearDisplay(unitErrorRecord.financialYear)} (
                  {unitErrorRecord.primaryFiling.id}) barely visible?
                </p>
                <p className="mt-1 text-[#6E2626]">
                  Filed in{' '}
                  <code className="font-mono text-[11px]">
                    "{unitErrorRecord.primaryFiling.rawUnit}"
                  </code>{' '}
                  (<strong className="tabular-nums">{formatInrCompact(unitErrorRecord.revenueInr)}</strong>{' '}
                  revenue, <strong className="tabular-nums">{formatPercent(unitErrorRecord.profitMarginPct, 2)}</strong>{' '}
                  margin). Preserved strictly as filed without silent correction.{' '}
                  <a href="#data-quality" className="font-medium underline underline-offset-2">
                    Inspect anomaly
                  </a>
                </p>
              </div>
            </div>
          )}

          {revisedRecord &&
            revisedRecord.primaryFiling &&
            revisedRecord.supersededFilings[0] && (
              <div className="rounded-[8px] border border-[var(--fs-warning-border)] bg-[var(--fs-warning-soft)] p-4 text-[12.5px] text-[#6B3E07]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">
                    {formatFinancialYearDisplay(revisedRecord.financialYear)} Restatement
                  </span>
                  <Badge tone="amber">{revisedRecord.primaryFiling.id} selected</Badge>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
                  <div className="font-sans text-[#8A5A1B]">Line item</div>
                  <div className="text-[#8A5A1B]">Orig ({revisedRecord.supersededFilings[0].id})</div>
                  <div className="text-[#6B3E07]">Rev ({revisedRecord.primaryFiling.id})</div>

                  <div className="font-sans text-[var(--fs-ink-secondary)]">Revenue</div>
                  <div className="tabular-nums text-[var(--fs-ink-muted)] line-through">
                    {formatInrCompact(revisedRecord.supersededFilings[0].revenueInr)}
                  </div>
                  <div className="tabular-nums font-semibold text-[var(--fs-ink)]">
                    {formatInrCompact(revisedRecord.revenueInr)}
                  </div>

                  <div className="font-sans text-[var(--fs-ink-secondary)]">Profit</div>
                  <div className="tabular-nums text-[var(--fs-ink-muted)] line-through">
                    {formatInrCompact(revisedRecord.supersededFilings[0].profitInr)}
                  </div>
                  <div className="tabular-nums font-semibold text-[var(--fs-accent)]">
                    {formatInrCompact(revisedRecord.profitInr)}
                  </div>
                </div>
              </div>
            )}
        </div>

        {/* Toggleable accessible data table */}
        {showTable && (
          <div className="mt-6 overflow-x-auto border-t border-[var(--fs-border)] pt-5">
            <table className="w-full min-w-[640px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="border-b border-[var(--fs-border-strong)] text-[10.5px] font-semibold tracking-[0.08em] text-[var(--fs-ink-muted)] uppercase">
                  <th className="py-2.5 pr-3">Financial Year</th>
                  <th className="py-2.5 pr-3">Filing ID</th>
                  <th className="py-2.5 pr-3 text-right">Revenue (Exact INR)</th>
                  <th className="py-2.5 pr-3 text-right">Profit (Exact INR)</th>
                  <th className="py-2.5 pr-3 text-right">Margin</th>
                  <th className="py-2.5 pr-3 text-right">Rev. Change</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--fs-border-subtle)]">
                {data.map((d) => (
                  <tr
                    key={d.fyKey}
                    className={d.isMissing ? 'bg-[var(--fs-warning-soft)]/60' : ''}
                  >
                    <td className="py-2.5 pr-3 font-medium text-[var(--fs-ink)]">
                      {d.fullLabel}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-[var(--fs-ink-muted)]">
                      {d.filingId ?? '—'}
                    </td>
                    <td className="tabular-nums py-2.5 pr-3 text-right text-[var(--fs-ink)]">
                      {d.isMissing ? 'Missing' : formatExactInr(d.revenueInr)}
                    </td>
                    <td
                      className={`tabular-nums py-2.5 pr-3 text-right ${
                        d.profitInr !== null && d.profitInr < 0
                          ? 'font-medium text-[var(--fs-danger)]'
                          : 'text-[var(--fs-accent)]'
                      }`}
                    >
                      {d.isMissing ? 'Missing' : formatExactInr(d.profitInr)}
                    </td>
                    <td className="tabular-nums py-2.5 pr-3 text-right text-[var(--fs-ink-secondary)]">
                      {formatPercent(d.marginPct, 2)}
                    </td>
                    <td className="tabular-nums py-2.5 pr-3 text-right text-[var(--fs-ink-muted)]">
                      {d.isMissing
                        ? '—'
                        : d.revPctChange !== null
                          ? `${formatPercent(d.revPctChange, 1, true)}${d.skipsMissing ? '†' : ''}`
                          : '—'}
                    </td>
                    <td className="py-2.5">
                      {d.isMissing ? (
                        <Badge tone="amber">Missing FY</Badge>
                      ) : d.hasSuspectedUnitError ? (
                        <Badge tone="red">Unit Flag</Badge>
                      ) : d.isRevised ? (
                        <Badge tone="amber">Revised</Badge>
                      ) : d.profitInr !== null && d.profitInr < 0 ? (
                        <Badge tone="red">Net Loss</Badge>
                      ) : (
                        <Badge tone="green">Reported</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2.5 text-[11px] text-[var(--fs-ink-muted)]">
              † Comparison spans a missing financial year and does not represent single-year YoY growth.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
