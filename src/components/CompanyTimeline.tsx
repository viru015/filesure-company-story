import { useState } from 'react';
import { formatDisplayDate, formatFinancialYearDisplay } from '../engine/dates';
import type { TimelineEvent } from '../engine/types';
import { Badge } from './Badge';
import { SectionHeading } from './SectionHeading';

interface CompanyTimelineProps {
  events: TimelineEvent[];
}

type FilterKey = 'all' | 'accounts' | 'capital' | 'governance' | 'flags';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'accounts', label: 'Accounts' },
  { key: 'capital', label: 'Equity & debt' },
  { key: 'governance', label: 'Board' },
  { key: 'flags', label: 'Flags & gaps' },
];

function matchesFilter(ev: TimelineEvent, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'accounts') {
    return (
      ev.category === 'accounts' ||
      ev.category === 'accounts-revised' ||
      ev.category === 'annual-return' ||
      ev.category === 'missing-period'
    );
  }
  if (filter === 'capital') {
    return ev.category === 'fundraising' || ev.category === 'loan';
  }
  if (filter === 'governance') {
    return ev.category === 'incorporation' || ev.category === 'governance';
  }
  if (filter === 'flags') {
    return (
      ev.isAnomaly ||
      ev.category === 'missing-period' ||
      ev.category === 'accounts-revised' ||
      ev.badge === 'Net Loss'
    );
  }
  return true;
}

export function CompanyTimeline({ events }: CompanyTimelineProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const filtered = events.filter((e) => matchesFilter(e, filter));

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24"
    >
      <SectionHeading
        id="story-heading"
        eyebrow="Chronological Record"
        title="The Company Story"
        description="Every corporate filing sequenced strictly by normalized filing date—keeping filing date distinct from financial year."
        accent="indigo"
        rightSlot={
          <div
            role="tablist"
            aria-label="Filter timeline events"
            className="inline-flex flex-wrap gap-1 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1"
          >
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.key)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white text-[#0D0D0E] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#0D0D0E]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        }
      />

      <div className="seq-frame p-3 sm:p-5">
        <ol className="divide-y divide-[#F3F4F6] overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white">
          {filtered.map((ev) => {
            const isMissing = ev.category === 'missing-period';
            const isSuperseded = ev.badge === 'Superseded';
            const isCritical = ev.isAnomaly && !isMissing;

            return (
              <li
                key={ev.id}
                className={`grid gap-3 px-5 py-5 transition-colors sm:grid-cols-12 sm:gap-6 sm:px-6 ${
                  isMissing
                    ? 'bg-[#FFFBEB]/65'
                    : isCritical
                      ? 'bg-[#FEF2F2]/55'
                      : isSuperseded
                        ? 'opacity-70'
                        : 'hover:bg-[#F9FAFB]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:col-span-3 sm:flex-col sm:items-start sm:gap-1 sm:pt-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        isCritical
                          ? 'bg-[#DC2626]'
                          : isMissing || ev.category === 'accounts-revised'
                            ? 'bg-[#F59E0B]'
                            : ev.category === 'fundraising' || ev.category === 'accounts'
                              ? 'bg-[#00BB7F]'
                              : 'bg-[#4F39F6]'
                      }`}
                    />
                    <span
                      className={`font-mono text-[12px] font-medium ${
                        isMissing ? 'text-[#B45309]' : 'text-[#0D0D0E]'
                      }`}
                    >
                      {ev.filedDate ? formatDisplayDate(ev.filedDate) : 'No filing date'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pl-4 font-mono text-[10.5px] text-[#99A1AF]">
                    {ev.financialYear && (
                      <span>{formatFinancialYearDisplay(ev.financialYear)}</span>
                    )}
                    {ev.filingId && <span>#{ev.filingId}</span>}
                  </div>
                </div>

                <div className="pl-4 sm:col-span-7 sm:pl-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-medium text-[#0D0D0E]">
                      {ev.title}
                    </h3>
                    {ev.badge && <Badge tone={ev.badgeTone}>{ev.badge}</Badge>}
                  </div>
                  <p className="mt-1 text-[13.5px] leading-[1.6] text-[#4A5565]">
                    {ev.summary}
                  </p>
                </div>

                <div className="pl-4 sm:col-span-2 sm:pt-0.5 sm:pl-0 sm:text-right">
                  {ev.highlightValue && (
                    <span
                      className={`tabular-nums text-[15px] font-medium ${
                        isMissing
                          ? 'text-[#B45309]'
                          : isCritical
                            ? 'text-[#B91C1C]'
                            : 'text-[#0D0D0E]'
                      }`}
                    >
                      {ev.highlightValue}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
