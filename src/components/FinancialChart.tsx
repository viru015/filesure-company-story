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
    <div className="max-w-[270px] rounded-sm border border-[#C9C4B8] bg-white p-3 text-xs shadow-md">
      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#ECE9E2] pb-1.5">
        <span className="font-semibold text-[#0F1E33]">{d.fullLabel}</span>
        {d.filingId && (
          <span className="font-mono text-[10px] text-[#5A6577]">{d.filingId}</span>
        )}
      </div>

      {d.isMissing ? (
        <p className="text-[#8A4F08]">
          No Accounts or Annual return filing on record. Not treated as zero.
        </p>
      ) : (
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#5A6577]">Revenue</span>
            <span className="tabular-nums font-semibold text-[#0F1E33]">
              {formatInrCompact(d.revenueInr)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#5A6577]">Net profit</span>
            <span
              className={`tabular-nums font-semibold ${
                d.profitInr !== null && d.profitInr < 0
                  ? 'text-[#9B2323]'
                  : 'text-[#165B40]'
              }`}
            >
              {formatInrCompact(d.profitInr)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#5A6577]">Profit margin</span>
            <span className="tabular-nums font-medium text-[#334155]">
              {formatPercent(d.marginPct, 2)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#5A6577]">Source unit</span>
            <span className="font-mono text-[11px] text-[#334155]">
              {d.rawUnit ?? 'unknown'}
            </span>
          </div>

          {d.isRevised && d.originalRevInr !== null && (
            <div className="mt-1.5 rounded-sm bg-[#FDF6EA] px-2 py-1 text-[11px] text-[#824B0A]">
              Revised filing (orig. {formatInrCompact(d.originalRevInr)} rev /{' '}
              {formatInrCompact(d.originalProfInr)} profit)
            </div>
          )}

          {d.hasSuspectedUnitError && (
            <div className="mt-1.5 rounded-sm bg-[#FCEAEA] px-2 py-1 text-[11px] text-[#9B2323]">
              Suspected unit-label error: reported in “{d.rawUnit}” (100× lower than adjacent years).
            </div>
          )}

          {d.skipsMissing && (
            <div className="mt-1.5 rounded-sm bg-[#F2F5FA] px-2 py-1 text-[11px] text-[#334155]">
              Comparison skips missing {d.skippedYears.map(formatFinancialYearDisplay).join(', ')}.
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

  const revisedRecord = annualSeries.find((r) => r.isRevised && r.supersededFilings.length > 0);
  const unitErrorRecord = annualSeries.find((r) => r.hasSuspectedUnitError);

  return (
    <section
      aria-labelledby="chart-heading"
      className="py-4"
    >
      <div className="editorial-card rounded-sm p-4 sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="chart-heading"
              className="font-serif text-[26px] leading-tight text-[#0F1E33]"
            >
              Revenue &amp; Net Profit Trajectory
            </h2>
            <p className="mt-1 text-xs text-[#5A6577]">
              Normalized to ₹ Crore for visual comparison · Missing periods shown as blank gaps, never zero
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Chart series mode"
              className="inline-flex rounded-sm border border-[#DCD8CE] bg-[#F7F6F2] p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setMode('both')}
                aria-pressed={mode === 'both'}
                className={`cursor-pointer rounded-sm px-3 py-1 transition-colors ${
                  mode === 'both'
                    ? 'bg-[#0F1E33] text-white'
                    : 'text-[#475365] hover:text-[#0F1E33]'
                }`}
              >
                Revenue &amp; Profit
              </button>
              <button
                type="button"
                onClick={() => setMode('profit')}
                aria-pressed={mode === 'profit'}
                className={`cursor-pointer rounded-sm px-3 py-1 transition-colors ${
                  mode === 'profit'
                    ? 'bg-[#0F1E33] text-white'
                    : 'text-[#475365] hover:text-[#0F1E33]'
                }`}
              >
                Profit / Loss Focus
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              aria-expanded={showTable}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#DCD8CE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F7F6F2]"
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
          <div className="h-[300px] w-full sm:h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E5DD" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#334155', fontSize: 11 }}
                  axisLine={{ stroke: '#C9C4B8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#5A6577', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v: number) => `₹${v.toFixed(mode === 'profit' ? 1 : 0)}`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(15,30,51,0.04)' }} />
                <ReferenceLine y={0} stroke="#0F1E33" strokeWidth={1.2} />

                {mode === 'both' && (
                  <Bar
                    dataKey="revenueCr"
                    name="Revenue (₹ Cr)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={38}
                  >
                    {data.map((entry) => (
                      <Cell
                        key={`rev-${entry.fyKey}`}
                        fill={
                          entry.hasSuspectedUnitError
                            ? '#B91C1C'
                            : entry.isRevised
                              ? '#254166'
                              : '#0F1E33'
                        }
                        fillOpacity={entry.isRevised ? 0.92 : 1}
                      />
                    ))}
                  </Bar>
                )}

                <Bar
                  dataKey="profitCr"
                  name="Net Profit (₹ Cr)"
                  radius={[2, 2, 0, 0]}
                  maxBarSize={mode === 'profit' ? 46 : 28}
                >
                  {data.map((entry) => (
                    <Cell
                      key={`prof-${entry.fyKey}`}
                      fill={
                        entry.profitCr !== null && entry.profitCr < 0
                          ? '#9B2323'
                          : '#1E7452'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#ECE9E2] pt-3 text-[11.5px] text-[#475365]">
            {mode === 'both' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0F1E33]" />
                Revenue (₹ Cr)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[#1E7452]" />
              Positive Profit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-[#9B2323]" />
              Net Loss / Unit Flag
            </span>
            <span className="inline-flex items-center gap-1 text-[#8A4F08]">
              <strong>*</strong> Missing FY (no bar, not zero)
            </span>
            <span className="inline-flex items-center gap-1 text-[#1E3A5F]">
              <strong>R</strong> Revised accounts
            </span>
            <span className="inline-flex items-center gap-1 text-[#9B2323]">
              <strong>!</strong> Suspected unit-label error
            </span>
          </figcaption>
        </figure>

        {/* Contextual audit strips below chart */}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {unitErrorRecord && unitErrorRecord.primaryFiling && (
            <div className="flex items-start gap-2.5 rounded-sm border border-[#F1C4C4] bg-[#FEF6F6] p-3 text-xs text-[#7D1D1D]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9B2323]" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Why is {formatFinancialYearDisplay(unitErrorRecord.financialYear)} ({unitErrorRecord.primaryFiling.id}) barely visible?
                </p>
                <p className="mt-1 leading-relaxed text-[#6E2626]">
                  It is filed with unit <code className="font-mono text-[11px]">"{unitErrorRecord.primaryFiling.rawUnit}"</code> (revenue{' '}
                  <strong className="tabular-nums">{formatInrCompact(unitErrorRecord.revenueInr)}</strong>, margin{' '}
                  <strong className="tabular-nums">{formatPercent(unitErrorRecord.profitMarginPct, 2)}</strong>). We intentionally kept the filed figure unchanged rather than guessing its unit. See{' '}
                  <a href="#data-quality" className="underline underline-offset-2">
                    Data Quality
                  </a>{' '}
                  for full analysis.
                </p>
              </div>
            </div>
          )}

          {revisedRecord && revisedRecord.primaryFiling && revisedRecord.supersededFilings[0] && (
            <div className="rounded-sm border border-[#E6D2AE] bg-[#FDF9F0] p-3 text-xs text-[#6B3E07]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {formatFinancialYearDisplay(revisedRecord.financialYear)} Revision Comparison
                </span>
                <Badge tone="amber">
                  {revisedRecord.primaryFiling.id} selected
                </Badge>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="text-[#8A5A1B]">Metric</div>
                <div className="text-[#8A5A1B]">Orig ({revisedRecord.supersededFilings[0].id})</div>
                <div className="text-[#6B3E07]">Rev ({revisedRecord.primaryFiling.id})</div>

                <div className="font-sans text-[#475365]">Revenue</div>
                <div className="tabular-nums text-[#5A6577] line-through">
                  {formatInrCompact(revisedRecord.supersededFilings[0].revenueInr)}
                </div>
                <div className="tabular-nums font-semibold text-[#0F1E33]">
                  {formatInrCompact(revisedRecord.revenueInr)}
                </div>

                <div className="font-sans text-[#475365]">Profit</div>
                <div className="tabular-nums text-[#5A6577] line-through">
                  {formatInrCompact(revisedRecord.supersededFilings[0].profitInr)}
                </div>
                <div className="tabular-nums font-semibold text-[#165B40]">
                  {formatInrCompact(revisedRecord.profitInr)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Optional accessible data table */}
        {showTable && (
          <div className="mt-4 overflow-x-auto border-t border-[#E3E0D8] pt-4">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D5D1C7] text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
                  <th className="py-2 pr-3">Financial Year</th>
                  <th className="py-2 pr-3">Filing ID</th>
                  <th className="py-2 pr-3 text-right">Revenue (Exact INR)</th>
                  <th className="py-2 pr-3 text-right">Profit (Exact INR)</th>
                  <th className="py-2 pr-3 text-right">Margin</th>
                  <th className="py-2 pr-3 text-right">Rev. Change</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9E2]">
                {data.map((d) => (
                  <tr key={d.fyKey} className={d.isMissing ? 'bg-[#FDF9F0]' : ''}>
                    <td className="py-2 pr-3 font-medium text-[#0F1E33]">{d.fullLabel}</td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-[#5A6577]">
                      {d.filingId ?? '—'}
                    </td>
                    <td className="tabular-nums py-2 pr-3 text-right text-[#0F1E33]">
                      {d.isMissing ? 'Missing' : formatExactInr(d.revenueInr)}
                    </td>
                    <td
                      className={`tabular-nums py-2 pr-3 text-right ${
                        d.profitInr !== null && d.profitInr < 0
                          ? 'font-medium text-[#9B2323]'
                          : 'text-[#165B40]'
                      }`}
                    >
                      {d.isMissing ? 'Missing' : formatExactInr(d.profitInr)}
                    </td>
                    <td className="tabular-nums py-2 pr-3 text-right text-[#334155]">
                      {formatPercent(d.marginPct, 2)}
                    </td>
                    <td className="tabular-nums py-2 pr-3 text-right text-[#475365]">
                      {d.isMissing
                        ? '—'
                        : d.revPctChange !== null
                          ? `${formatPercent(d.revPctChange, 1, true)}${d.skipsMissing ? '†' : ''}`
                          : '—'}
                    </td>
                    <td className="py-2">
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
            <p className="mt-2 text-[11px] text-[#5A6577]">
              † Comparison spans a missing financial year and does not represent single-year YoY growth.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
