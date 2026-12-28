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
      className="fs-section-rule py-16 sm:py-24"
    >
      <SectionHeading
        id="story-heading"
        eyebrow="Chronological Record"
        title="The Company Story"
        description="Every corporate filing sequenced strictly by normalized filing date. Filing date is separated from financial year so late submissions and date contradictions stay transparent."
        accent="teal"
        rightSlot={
          <div
            role="tablist"
            aria-label="Filter timeline events"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--fs-border)]"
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
                  className={`relative -mb-px cursor-pointer border-b-[1.5px] pb-2.5 text-[12.5px] whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[var(--fs-ink)] font-medium text-[var(--fs-ink)]'
                      : 'border-transparent text-[var(--fs-ink-muted)] hover:text-[var(--fs-ink)]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Editorial two-column chronology */}
      <ol className="divide-y divide-[var(--fs-border-subtle)] border-t border-b border-[var(--fs-border)]">
        {filtered.map((ev) => {
          const isMissing = ev.category === 'missing-period';
          const isSuperseded = ev.badge === 'Superseded';
          const isCritical = ev.isAnomaly && !isMissing;

          return (
            <li
              key={ev.id}
              className={`grid gap-3 py-5 transition-colors sm:grid-cols-12 sm:gap-6 sm:py-6 ${
                isMissing
                  ? 'bg-[var(--fs-warning-soft)]/55 px-4 -mx-4 rounded-[6px]'
                  : isCritical
                    ? 'bg-[var(--fs-danger-soft)]/45 px-4 -mx-4 rounded-[6px]'
                    : isSuperseded
                      ? 'opacity-70'
                      : 'hover:bg-[#F6F5F1]/70 sm:px-3 sm:-mx-3 sm:rounded-[6px]'
              }`}
            >
              {/* Left date & FY metadata column */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:col-span-3 sm:flex-col sm:items-start sm:gap-1 sm:pt-0.5">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      isCritical
                        ? 'bg-[var(--fs-danger)]'
                        : isMissing
                          ? 'bg-[var(--fs-warning)]'
                          : ev.category === 'accounts-revised'
                            ? 'bg-[var(--fs-warning)]'
                            : ev.category === 'fundraising' || ev.category === 'accounts'
                              ? 'bg-[var(--fs-accent)]'
                              : 'bg-[var(--fs-ink)]/55'
                    }`}
                  />
                  <span
                    className={`font-mono text-[12px] font-medium ${
                      isMissing ? 'text-[var(--fs-warning)]' : 'text-[var(--fs-ink)]'
                    }`}
                  >
                    {ev.filedDate ? formatDisplayDate(ev.filedDate) : 'No filing date'}
                  </span>
                </div>
                <div className="flex items-center gap-2 pl-4 font-mono text-[10.5px] text-[var(--fs-ink-faint)]">
                  {ev.financialYear && (
                    <span>{formatFinancialYearDisplay(ev.financialYear)}</span>
                  )}
                  {ev.filingId && <span>#{ev.filingId}</span>}
                </div>
              </div>

              {/* Center narrative column */}
              <div className="pl-4 sm:col-span-7 sm:pl-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[15.5px] font-medium tracking-[-0.01em] text-[var(--fs-ink)]">
                    {ev.title}
                  </h3>
                  {ev.badge && <Badge tone={ev.badgeTone}>{ev.badge}</Badge>}
                </div>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[var(--fs-ink-secondary)]">
                  {ev.summary}
                </p>
              </div>

              {/* Right highlight value */}
              <div className="pl-4 sm:col-span-2 sm:pl-0 sm:text-right sm:pt-0.5">
                {ev.highlightValue && (
                  <span
                    className={`tabular-nums text-[15px] font-medium ${
                      isMissing
                        ? 'text-[var(--fs-warning)]'
                        : isCritical
                          ? 'text-[var(--fs-danger)]'
                          : 'text-[var(--fs-ink)]'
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
    </section>
  );
}
