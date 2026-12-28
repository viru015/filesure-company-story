import { useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CalendarOff,
  FileText,
  Landmark,
  Users,
} from 'lucide-react';
import { formatDisplayDate, formatFinancialYearDisplay } from '../engine/dates';
import type { TimelineCategory, TimelineEvent } from '../engine/types';
import { Badge } from './Badge';

interface CompanyTimelineProps {
  events: TimelineEvent[];
}

type FilterKey = 'all' | 'accounts' | 'governance' | 'capital' | 'flags';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All events' },
  { key: 'accounts', label: 'Accounts & returns' },
  { key: 'capital', label: 'Equity & loans' },
  { key: 'governance', label: 'Board & founding' },
  { key: 'flags', label: 'Flags & gaps' },
];

function getIcon(category: TimelineCategory, isAnomaly: boolean) {
  if (isAnomaly && category !== 'missing-period') {
    return <AlertTriangle className="h-3.5 w-3.5 text-[#9B2323]" aria-hidden="true" />;
  }
  switch (category) {
    case 'incorporation':
      return <Building2 className="h-3.5 w-3.5 text-[#0F1E33]" aria-hidden="true" />;
    case 'accounts':
    case 'accounts-revised':
    case 'annual-return':
      return <FileText className="h-3.5 w-3.5 text-[#165B40]" aria-hidden="true" />;
    case 'fundraising':
      return <Banknote className="h-3.5 w-3.5 text-[#165B40]" aria-hidden="true" />;
    case 'loan':
      return <Landmark className="h-3.5 w-3.5 text-[#0F1E33]" aria-hidden="true" />;
    case 'governance':
      return <Users className="h-3.5 w-3.5 text-[#0F1E33]" aria-hidden="true" />;
    case 'missing-period':
      return <CalendarOff className="h-3.5 w-3.5 text-[#92540A]" aria-hidden="true" />;
    default:
      return <FileText className="h-3.5 w-3.5 text-[#5A6577]" aria-hidden="true" />;
  }
}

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
    <section id="story" aria-labelledby="story-heading" className="py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.1em] text-[#165B40] uppercase">
            Chronological Record
          </p>
          <h2
            id="story-heading"
            className="mt-1 font-serif text-[32px] leading-tight text-[#0F1E33]"
          >
            The Company Story
          </h2>
          <p className="mt-1 max-w-2xl text-[13.5px] text-[#5A6577]">
            Ordered strictly by normalized filing date. Filing date is separated from financial year so late or out-of-order entries remain transparent.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter timeline events"
          className="flex flex-wrap gap-1.5"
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
                className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#0F1E33] bg-[#0F1E33] text-white'
                    : 'border-[#DCD8CE] bg-white text-[#475365] hover:border-[#0F1E33]/40 hover:text-[#0F1E33]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <ol className="relative space-y-3 border-l border-[#D8D4CA] pl-5 sm:pl-6">
        {filtered.map((ev) => {
          const isMissing = ev.category === 'missing-period';
          const isSuperseded = ev.badge === 'Superseded';
          return (
            <li key={ev.id} className="relative">
              {/* Timeline marker dot */}
              <span
                className={`absolute -left-[29px] top-4 flex h-4 w-4 items-center justify-center rounded-full border sm:-left-[33px] ${
                  ev.isAnomaly && !isMissing
                    ? 'border-[#9B2323] bg-[#FCEAEA]'
                    : isMissing
                      ? 'border-[#B76E14] bg-[#FDF1DF]'
                      : ev.category === 'accounts-revised'
                        ? 'border-[#B76E14] bg-[#FDF6EA]'
                        : 'border-[#C9C4B8] bg-white'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    ev.isAnomaly && !isMissing
                      ? 'bg-[#9B2323]'
                      : isMissing
                        ? 'bg-[#B76E14]'
                        : 'bg-[#0F1E33]'
                  }`}
                />
              </span>

              <article
                className={`rounded-sm border p-4 transition-colors ${
                  isMissing
                    ? 'border-dashed border-[#DFB97D] bg-[#FDF9F0]'
                    : ev.isAnomaly
                      ? 'border-[#EABABA] bg-[#FFFBFB]'
                      : isSuperseded
                        ? 'border-[#E3E0D8] bg-[#FAF9F6] opacity-80'
                        : 'editorial-card'
                }`}
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#0F1E33]">
                        {getIcon(ev.category, ev.isAnomaly)}
                        {ev.filedDate ? (
                          <span>Filed {formatDisplayDate(ev.filedDate)}</span>
                        ) : (
                          <span className="text-[#8A4F08]">No filing date</span>
                        )}
                      </span>

                      {ev.financialYear && (
                        <span className="rounded-sm bg-[#F0EEE8] px-1.5 py-0.5 font-mono text-[10px] text-[#475365]">
                          {formatFinancialYearDisplay(ev.financialYear)}
                        </span>
                      )}

                      {ev.filingId && (
                        <span className="font-mono text-[10.5px] text-[#5A6577]">
                          #{ev.filingId}
                        </span>
                      )}

                      {ev.badge && <Badge tone={ev.badgeTone}>{ev.badge}</Badge>}
                    </div>

                    <h3 className="mt-1.5 text-[15px] font-semibold text-[#0F1E33]">
                      {ev.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#475365]">
                      {ev.summary}
                    </p>
                  </div>

                  {ev.highlightValue && (
                    <div className="shrink-0 sm:text-right">
                      <span
                        className={`tabular-nums text-[15px] font-semibold ${
                          isMissing
                            ? 'text-[#8A4F08]'
                            : ev.isAnomaly
                              ? 'text-[#9B2323]'
                              : 'text-[#0F1E33]'
                        }`}
                      >
                        {ev.highlightValue}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
