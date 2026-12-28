import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Info, ShieldAlert } from 'lucide-react';
import { formatFinancialYearDisplay } from '../engine/dates';
import type { AnomalyRecord } from '../engine/types';
import { Badge } from './Badge';
import { SectionHeading } from './SectionHeading';

interface DataQualitySectionProps {
  anomalies: AnomalyRecord[];
}

type TierFilter = 'all' | 'critical-unresolved' | 'high-unresolved' | 'resolved' | 'info';

function getTier(a: AnomalyRecord): Exclude<TierFilter, 'all'> {
  if (a.status === 'unresolved' && a.severity === 'critical') return 'critical-unresolved';
  if (a.status === 'unresolved') return 'high-unresolved';
  if (a.status === 'resolved') return 'resolved';
  return 'info';
}

function tierLabel(tier: Exclude<TierFilter, 'all'>): string {
  switch (tier) {
    case 'critical-unresolved':
      return 'Critical Unresolved';
    case 'high-unresolved':
      return 'High Unresolved';
    case 'resolved':
      return 'Resolved';
    case 'info':
      return 'Informational';
  }
}

function tierAccentBorder(tier: Exclude<TierFilter, 'all'>): string {
  switch (tier) {
    case 'critical-unresolved':
      return 'border-l-[var(--fs-danger)]';
    case 'high-unresolved':
      return 'border-l-[var(--fs-warning)]';
    case 'resolved':
      return 'border-l-[var(--fs-accent)]';
    case 'info':
      return 'border-l-[var(--fs-border-strong)]';
  }
}

function statusBadge(a: AnomalyRecord) {
  const tier = getTier(a);
  if (tier === 'critical-unresolved') {
    return (
      <Badge tone="red">
        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
        Critical Unresolved
      </Badge>
    );
  }
  if (tier === 'high-unresolved') {
    return (
      <Badge tone="amber">
        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
        High Unresolved
      </Badge>
    );
  }
  if (tier === 'resolved') {
    return (
      <Badge tone="green">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Resolved
      </Badge>
    );
  }
  return (
    <Badge tone="neutral">
      <Info className="h-3 w-3" aria-hidden="true" />
      Observation
    </Badge>
  );
}

function conclusionsCopy(a: AnomalyRecord): { canConclude: string; cannotConclude: string } {
  if (a.classification === 'data-error' && a.status === 'unresolved') {
    return {
      canConclude:
        'A material inconsistency exists inside the supplied filings extract and has been preserved without silent editing.',
      cannotConclude:
        'Intent, negligence, or exact corrected figures cannot be established without inspecting original signed filings or charge records.',
    };
  }
  if (a.classification === 'data-error' && a.status === 'resolved') {
    return {
      canConclude:
        'The duplicate entry matches in ID and normalized financial values and has been deduplicated deterministically.',
      cannotConclude:
        'Whether the duplicate arose from a portal re-submission or an extract assembly issue is not recorded.',
    };
  }
  if (a.category === 'Missing Period') {
    return {
      canConclude:
        'No Accounts or Annual return record is present for this financial year in the supplied dataset.',
      cannotConclude:
        'Whether the company failed to file statutorily or the filing was omitted from the extract cannot be confirmed here.',
    };
  }
  if (a.classification === 'business-event') {
    return {
      canConclude:
        'The movement is accurately calculated from normalized reported filings and reflects real variance worth reviewing.',
      cannotConclude:
        'Unusual financial swings or net losses alone do not indicate accounting error, fraud, or misconduct.',
    };
  }
  return {
    canConclude:
      'Data formatting and revisions were handled transparently with all source entries kept intact for audit.',
    cannotConclude:
      'Underlying commercial reasons for the revision or missing annual returns cannot be inferred from this extract alone.',
  };
}

export function DataQualitySection({ anomalies }: DataQualitySectionProps) {
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    return new Set(
      anomalies
        .filter((a) => getTier(a) === 'critical-unresolved')
        .map((a) => a.id),
    );
  });

  const toggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const counts = {
    'critical-unresolved': anomalies.filter((a) => getTier(a) === 'critical-unresolved').length,
    'high-unresolved': anomalies.filter((a) => getTier(a) === 'high-unresolved').length,
    resolved: anomalies.filter((a) => getTier(a) === 'resolved').length,
    info: anomalies.filter((a) => getTier(a) === 'info').length,
  };

  const visible = anomalies.filter((a) =>
    tierFilter === 'all' ? true : getTier(a) === tierFilter,
  );

  return (
    <section
      id="data-quality"
      aria-labelledby="data-quality-heading"
      className="fs-section-rule py-16 sm:py-24"
    >
      <SectionHeading
        id="data-quality-heading"
        eyebrow="Data Quality & Audit Registry"
        title="What Stands Out — and What Remains Unresolved"
        description="Every filing was audited deterministically. Actual data errors are kept strictly distinct from resolved formatting issues and potentially legitimate business events."
        accent="danger"
      />

      {/* Restrained 4-tier summary strip */}
      <div className="fs-card mb-7 grid divide-y divide-[var(--fs-border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
        {(
          [
            {
              key: 'critical-unresolved' as const,
              label: 'Critical Unresolved',
              desc: 'Verify before relying on record',
              color: 'text-[var(--fs-danger)]',
            },
            {
              key: 'high-unresolved' as const,
              label: 'High Unresolved',
              desc: 'Missing statutory period gap',
              color: 'text-[var(--fs-warning)]',
            },
            {
              key: 'resolved' as const,
              label: 'Resolved in Engine',
              desc: 'Handled with audit trail intact',
              color: 'text-[var(--fs-accent)]',
            },
            {
              key: 'info' as const,
              label: 'Informational',
              desc: 'Business events & coverage notes',
              color: 'text-[var(--fs-ink)]',
            },
          ] as const
        ).map((item, idx) => (
          <button
            key={item.key}
            type="button"
            onClick={() =>
              setTierFilter((prev) => (prev === item.key ? 'all' : item.key))
            }
            className={`cursor-pointer p-5 text-left transition-colors hover:bg-[var(--fs-bg)] ${
              idx < 3 ? 'lg:border-r lg:border-[var(--fs-border-subtle)]' : ''
            } ${idx % 2 === 0 ? 'sm:border-r sm:border-[var(--fs-border-subtle)]' : ''} ${
              idx < 2 ? 'sm:border-b sm:border-[var(--fs-border-subtle)] lg:border-b-0' : ''
            } ${tierFilter === item.key ? 'bg-[var(--fs-bg)]' : ''}`}
          >
            <div className="text-[11px] font-semibold tracking-[0.06em] text-[var(--fs-ink-muted)] uppercase">
              {item.label}
            </div>
            <div className={`tabular-nums mt-2 text-[28px] leading-none font-medium ${item.color}`}>
              {counts[item.key]}
            </div>
            <p className="mt-1.5 text-[11.5px] text-[var(--fs-ink-muted)]">{item.desc}</p>
          </button>
        ))}
      </div>

      {/* Filter underline tabs */}
      <div
        role="tablist"
        aria-label="Filter anomaly registry"
        className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--fs-border)]"
      >
        {(
          [
            { key: 'all', label: `All (${anomalies.length})` },
            {
              key: 'critical-unresolved',
              label: `${tierLabel('critical-unresolved')} (${counts['critical-unresolved']})`,
            },
            {
              key: 'high-unresolved',
              label: `${tierLabel('high-unresolved')} (${counts['high-unresolved']})`,
            },
            {
              key: 'resolved',
              label: `${tierLabel('resolved')} (${counts.resolved})`,
            },
            {
              key: 'info',
              label: `${tierLabel('info')} (${counts.info})`,
            },
          ] as Array<{ key: TierFilter; label: string }>
        ).map((tab) => {
          const active = tierFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTierFilter(tab.key)}
              className={`-mb-px cursor-pointer border-b-[1.5px] pb-2.5 text-[12.5px] whitespace-nowrap transition-colors ${
                active
                  ? 'border-[var(--fs-ink)] font-medium text-[var(--fs-ink)]'
                  : 'border-transparent text-[var(--fs-ink-muted)] hover:text-[var(--fs-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Accordion list */}
      <div className="space-y-3">
        {visible.map((a) => {
          const expanded = expandedIds.has(a.id);
          const tier = getTier(a);
          const conclusion = conclusionsCopy(a);

          return (
            <article
              key={a.id}
              className={`fs-card overflow-hidden border-l-[3px] ${tierAccentBorder(tier)}`}
            >
              <button
                type="button"
                onClick={() => toggle(a.id)}
                aria-expanded={expanded}
                className="flex w-full cursor-pointer items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--fs-surface-hover)]"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10.5px] text-[var(--fs-ink-faint)]">
                      {a.id}
                    </span>
                    {statusBadge(a)}
                    <Badge tone="neutral">{a.category}</Badge>
                    {a.affectedFinancialYears.length > 0 && (
                      <span className="font-mono text-[10.5px] text-[var(--fs-ink-muted)]">
                        {a.affectedFinancialYears.map(formatFinancialYearDisplay).join(', ')}
                      </span>
                    )}
                  </div>
                  <h3 className="text-[15px] font-medium text-[var(--fs-ink)]">
                    {a.title}
                  </h3>
                  {a.affectedFilingIds.length > 0 && (
                    <p className="mt-1 font-mono text-[11px] text-[var(--fs-ink-faint)]">
                      Ref: {a.affectedFilingIds.join(', ')}
                    </p>
                  )}
                </div>

                <span className="mt-1 shrink-0 text-[var(--fs-ink-muted)]">
                  {expanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              </button>

              {expanded && (
                <div className="border-t border-[var(--fs-border-subtle)] bg-[var(--fs-bg)]/65 px-5 py-5 text-[13px] leading-[1.62] text-[var(--fs-ink-secondary)]">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <h4 className="text-[10.5px] font-semibold tracking-[0.1em] text-[var(--fs-ink-muted)] uppercase">
                        What was detected
                      </h4>
                      <p className="mt-1.5">{a.observed}</p>
                    </div>
                    <div>
                      <h4 className="text-[10.5px] font-semibold tracking-[0.1em] text-[var(--fs-ink-muted)] uppercase">
                        Why it matters
                      </h4>
                      <p className="mt-1.5">{a.whyItMatters}</p>
                    </div>
                    <div>
                      <h4 className="text-[10.5px] font-semibold tracking-[0.1em] text-[var(--fs-ink-muted)] uppercase">
                        Engine handling &amp; status
                      </h4>
                      <p className="mt-1.5">{a.actionTaken}</p>
                      <p className="mt-1.5 font-medium text-[var(--fs-ink)]">
                        {a.resolutionNote}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-[10.5px] font-semibold tracking-[0.1em] text-[var(--fs-ink-muted)] uppercase">
                        What can &amp; cannot be concluded
                      </h4>
                      <p className="mt-1.5">
                        <strong className="font-medium text-[var(--fs-ink)]">Can conclude:</strong>{' '}
                        {conclusion.canConclude}
                      </p>
                      <p className="mt-1.5">
                        <strong className="font-medium text-[var(--fs-ink)]">Cannot conclude:</strong>{' '}
                        {conclusion.cannotConclude}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
