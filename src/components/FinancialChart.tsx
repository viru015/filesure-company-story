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
    <div className="max-w-[280px] rounded-[12px] border border-[#E5E7EB] bg-white p-3.5 text-[12px] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
      <div className="mb-2 flex items-center justify-between gap-3 border-b border-[#F3F4F6] pb-2">
        <span className="font-semibold text-[#0D0D0E]">{d.fullLabel}</span>
        {d.filingId && (
          <span className="font-mono text-[10.5px] text-[#99A1AF]">{d.filingId}</span>
        )}
      </div>

      {d.isMissing ? (
        <p className="leading-relaxed text-[#B45309]">
          No Accounts or Annual return filing on record. Rendered as a blank gap — never zero.
        </p>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-5">
            <span className="text-[#6B7280]">Revenue</span>
            <span className="tabular-nums font-semibold text-[#0D0D0E]">
              {formatInrCompact(d.revenueInr)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[#6B7280]">Net profit</span>
            <span
              className={`tabular-nums font-semibold ${
                d.profitInr !== null && d.profitInr < 0
                  ? 'text-[#B91C1C]'
                  : 'text-[#007956]'
              }`}
            >
              {formatInrCompact(d.profitInr)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[#6B7280]">Profit margin</span>
            <span className="tabular-nums font-medium text-[#364153]">
              {formatPercent(d.marginPct, 2)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-5">
            <span className="text-[#6B7280]">Filed unit</span>
            <span className="font-mono text-[11px] text-[#364153]">
              {d.rawUnit ?? 'unknown'}
            </span>
          </div>

          {d.isRevised && d.originalRevInr !== null && (
            <div className="mt-2 rounded-[8px] bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] text-[#B45309]">
              Revised filing (orig. {formatInrCompact(d.originalRevInr)} rev /{' '}
              {formatInrCompact(d.originalProfInr)} profit)
            </div>
          )}

          {d.hasSuspectedUnitError && (
            <div className="mt-2 rounded-[8px] bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] text-[#B91C1C]">
              Suspected unit-label error: filed in “{d.rawUnit}” (100× lower than adjacent years).
            </div>
          )}

          {d.skipsMissing && (
            <div className="mt-2 rounded-[8px] bg-[#F3F4F6] px-2.5 py-1.5 text-[11px] text-[#364153]">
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
    <section
      aria-labelledby="chart-heading"
      className="mx-auto max-w-[1200px] px-5 pt-4 pb-20 sm:px-8 sm:pb-28"
    >
      {/* Sequence-style outer #f9fafb rounded-[24px] bento frame */}
      <div className="seq-frame p-4 sm:p-7">
        {/* Nested pure white rounded-[16px] chart card */}
        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] sm:p-7">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3
                id="chart-heading"
                className="font-serif text-[28px] leading-tight font-light text-[#0D0D0E]"
              >
                Revenue &amp; Net Profit Trajectory
              </h3>
              <p className="mt-1 text-[13px] text-[#6B7280]">
                Normalized to ₹ Crore · Missing periods remain empty gaps, never zero
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Segmented pill toggle */}
              <div
                role="group"
                aria-label="Chart series mode"
                className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-0.5 text-[12px] font-medium"
              >
                <button
                  type="button"
                  onClick={() => setMode('both')}
                  aria-pressed={mode === 'both'}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 transition-all ${
                    mode === 'both'
                      ? 'bg-white text-[#0D0D0E] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#0D0D0E]'
                  }`}
                >
                  Revenue &amp; Profit
                </button>
                <button
                  type="button"
                  onClick={() => setMode('profit')}
                  aria-pressed={mode === 'profit'}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 transition-all ${
                    mode === 'profit'
                      ? 'bg-white text-[#0D0D0E] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#0D0D0E]'
                  }`}
                >
                  Profit / Loss Focus
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowTable((v) => !v)}
                aria-expanded={showTable}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#364153] shadow-xs transition-colors hover:bg-[#F9FAFB]"
              >
                <TableIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {showTable ? 'Hide table' : 'Data table'}
              </button>
            </div>
          </div>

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
                  <CartesianGrid strokeDasharray="2 4" stroke="#F3F4F6" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#4A5565', fontSize: 11 }}
                    axisLine={{ stroke: '#E5E7EB' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#99A1AF', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                    tickFormatter={(v: number) =>
                      `₹${v.toFixed(mode === 'profit' ? 1 : 0)}`
                    }
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: 'rgba(79,57,246,0.04)' }}
                  />
                  <ReferenceLine y={0} stroke="#0D0D0E" strokeWidth={1} />

                  {mode === 'both' && (
                    <Bar
                      dataKey="revenueCr"
                      name="Revenue (₹ Cr)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={42}
                    >
                      {data.map((entry) => (
                        <Cell
                          key={`rev-${entry.fyKey}`}
                          fill={
                            entry.hasSuspectedUnitError
                              ? '#DC2626'
                              : entry.fyKey === selectedFy
                                ? '#4F39F6'
                                : entry.isRevised
                                  ? '#374151'
                                  : '#0D0D0E'
                          }
                        />
                      ))}
                    </Bar>
                  )}

                  <Bar
                    dataKey="profitCr"
                    name="Net Profit (₹ Cr)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={mode === 'profit' ? 48 : 28}
                  >
                    {data.map((entry) => (
                      <Cell
                        key={`prof-${entry.fyKey}`}
                        fill={
                          entry.profitCr !== null && entry.profitCr < 0
                            ? '#DC2626'
                            : '#00BB7F'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <figcaption className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F3F4F6] pt-3.5 text-[11.5px] text-[#6B7280]">
              {mode === 'both' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0D0D0E]" />
                  Revenue (₹ Cr)
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#00BB7F]" />
                Positive Profit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#DC2626]" />
                Net Loss / Unit Flag
              </span>
              <span className="inline-flex items-center gap-1 text-[#B45309]">
                <strong>*</strong> Missing FY (no bar)
              </span>
              <span className="inline-flex items-center gap-1 text-[#4F39F6]">
                <strong>●</strong> Selected FY
              </span>
              <span className="inline-flex items-center gap-1 text-[#DC2626]">
                <strong>!</strong> Suspected unit error
              </span>
            </figcaption>
          </figure>

          {/* Toggleable data table */}
          {showTable && (
            <div className="mt-6 overflow-x-auto border-t border-[#E5E7EB] pt-5">
              <table className="w-full min-w-[640px] border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[10.5px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                    <th className="py-2.5 pr-3">Financial Year</th>
                    <th className="py-2.5 pr-3">Filing ID</th>
                    <th className="py-2.5 pr-3 text-right">Revenue (Exact INR)</th>
                    <th className="py-2.5 pr-3 text-right">Profit (Exact INR)</th>
                    <th className="py-2.5 pr-3 text-right">Margin</th>
                    <th className="py-2.5 pr-3 text-right">Rev. Change</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {data.map((d) => (
                    <tr
                      key={d.fyKey}
                      className={d.isMissing ? 'bg-[#FFFBEB]/60' : ''}
                    >
                      <td className="py-2.5 pr-3 font-medium text-[#0D0D0E]">
                        {d.fullLabel}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#6B7280]">
                        {d.filingId ?? '—'}
                      </td>
                      <td className="tabular-nums py-2.5 pr-3 text-right text-[#0D0D0E]">
                        {d.isMissing ? 'Missing' : formatExactInr(d.revenueInr)}
                      </td>
                      <td
                        className={`tabular-nums py-2.5 pr-3 text-right ${
                          d.profitInr !== null && d.profitInr < 0
                            ? 'font-medium text-[#B91C1C]'
                            : 'text-[#007956]'
                        }`}
                      >
                        {d.isMissing ? 'Missing' : formatExactInr(d.profitInr)}
                      </td>
                      <td className="tabular-nums py-2.5 pr-3 text-right text-[#364153]">
                        {formatPercent(d.marginPct, 2)}
                      </td>
                      <td className="tabular-nums py-2.5 pr-3 text-right text-[#6B7280]">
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
              <p className="mt-2.5 text-[11px] text-[#6B7280]">
                † Comparison spans a missing financial year and does not represent single-year YoY growth.
              </p>
            </div>
          )}
        </div>

        {/* Interactive FY Inspector inside bento sub-card */}
        {activeRecord && (
          <div className="mt-4 rounded-[16px] border border-[#E5E7EB] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
              <span className="text-[11px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                Inspect Financial Year
              </span>
              <div
                role="tablist"
                aria-label="Select financial year to inspect"
                className="flex flex-wrap gap-1.5"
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
                      className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10.5px] transition-colors ${
                        selected
                          ? 'border-[#0D0D0E] bg-[#0D0D0E] text-white'
                          : rec.isMissing
                            ? 'border-dashed border-[#FCD34D] bg-[#FFFBEB] text-[#B45309]'
                            : rec.hasSuspectedUnitError
                              ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                              : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#364153] hover:border-[#D1D5DB]'
                      }`}
                    >
                      {rec.financialYear}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 border-t border-[#F3F4F6] pt-4 sm:grid-cols-4">
              <div>
                <div className="text-[11px] text-[#99A1AF]">Selected period</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[14px] font-semibold text-[#0D0D0E]">
                  <span>{formatFinancialYearDisplay(activeRecord.financialYear)}</span>
                  {activeRecord.isMissing && <Badge tone="amber">Missing</Badge>}
                  {activeRecord.isRevised && <Badge tone="amber">Revised</Badge>}
                  {activeRecord.hasSuspectedUnitError && <Badge tone="red">Unit Flag</Badge>}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[#99A1AF]">
                  {activeRecord.primaryFiling
                    ? `Filing #${activeRecord.primaryFiling.id} · ${activeRecord.primaryFiling.rawUnit}`
                    : 'No filing on record'}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[#99A1AF]">Revenue (exact INR)</div>
                <div className="tabular-nums mt-0.5 text-[15px] font-semibold text-[#0D0D0E]">
                  {activeRecord.isMissing ? '—' : formatExactInr(activeRecord.revenueInr)}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[#99A1AF]">Profit (exact INR)</div>
                <div
                  className={`tabular-nums mt-0.5 text-[15px] font-semibold ${
                    activeRecord.profitInr !== null && activeRecord.profitInr < 0
                      ? 'text-[#B91C1C]'
                      : 'text-[#007956]'
                  }`}
                >
                  {activeRecord.isMissing ? '—' : formatExactInr(activeRecord.profitInr)}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[#99A1AF]">Margin &amp; YoY</div>
                <div className="tabular-nums mt-0.5 text-[14px] font-medium text-[#0D0D0E]">
                  {activeRecord.isMissing
                    ? '—'
                    : `${formatPercent(activeRecord.profitMarginPct, 2)} margin`}
                </div>
                <div className="mt-0.5 text-[11px] text-[#6B7280]">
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

        {/* 2-column sub-bento audit callouts */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {unitErrorRecord && unitErrorRecord.primaryFiling && (
            <div className="flex items-start gap-3 rounded-[16px] border border-[#FECACA] bg-[#FEF2F2]/70 p-5 text-[12.5px] leading-relaxed text-[#7F1D1D]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-[#B91C1C]">
                  Why is {formatFinancialYearDisplay(unitErrorRecord.financialYear)} (
                  {unitErrorRecord.primaryFiling.id}) barely visible?
                </p>
                <p className="mt-1">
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
              <div className="rounded-[16px] border border-[#FDE68A] bg-[#FFFBEB]/70 p-5 text-[12.5px] text-[#78350F]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">
                    {formatFinancialYearDisplay(revisedRecord.financialYear)} Restatement
                  </span>
                  <Badge tone="amber">{revisedRecord.primaryFiling.id} selected</Badge>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
                  <div className="font-sans text-[#92400E]">Line item</div>
                  <div className="text-[#92400E]">
                    Orig ({revisedRecord.supersededFilings[0].id})
                  </div>
                  <div className="text-[#78350F]">
                    Rev ({revisedRecord.primaryFiling.id})
                  </div>

                  <div className="font-sans text-[#364153]">Revenue</div>
                  <div className="tabular-nums text-[#6B7280] line-through">
                    {formatInrCompact(revisedRecord.supersededFilings[0].revenueInr)}
                  </div>
                  <div className="tabular-nums font-semibold text-[#0D0D0E]">
                    {formatInrCompact(revisedRecord.revenueInr)}
                  </div>

                  <div className="font-sans text-[#364153]">Profit</div>
                  <div className="tabular-nums text-[#6B7280] line-through">
                    {formatInrCompact(revisedRecord.supersededFilings[0].profitInr)}
                  </div>
                  <div className="tabular-nums font-semibold text-[#007956]">
                    {formatInrCompact(revisedRecord.profitInr)}
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
    </section>
  );
}
