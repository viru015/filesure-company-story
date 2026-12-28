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

function dotColor(tier: Exclude<TierFilter, 'all'>): string {
  switch (tier) {
    case 'critical-unresolved':
      return 'bg-[#DC2626]';
    case 'high-unresolved':
      return 'bg-[#F59E0B]';
    case 'resolved':
      return 'bg-[#00BB7F]';
    case 'info':
      return 'bg-[#625FFF]';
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
    <Badge tone="indigo">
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
      className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24"
    >
      <SectionHeading
        id="data-quality-heading"
        eyebrow="Audit Watchtower"
        title="Data Quality & Unresolved Anomalies"
        description="Every filing was audited deterministically—separating critical unresolved errors from resolved normalization issues and potentially legitimate business events."
        accent="danger"
      />

      {/* Sequence Watchtower-style outer #f9fafb rounded-[24px] frame */}
      <div className="seq-frame p-4 sm:p-6">
        {/* Top segmented bar */}
        <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter anomaly registry"
            className="inline-flex flex-wrap gap-1 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1"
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
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white text-[#0D0D0E] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#0D0D0E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[11px] text-[#99A1AF]">
            Showing {visible.length} of {anomalies.length} audit findings
          </span>
        </div>

        {/* Nested white triage cards */}
        <div className="space-y-2.5">
          {visible.map((a) => {
            const expanded = expandedIds.has(a.id);
            const tier = getTier(a);
            const conclusion = conclusionsCopy(a);

            return (
              <article
                key={a.id}
                className="overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white transition-colors hover:border-[#D1D5DB]"
              >
                <button
                  type="button"
                  onClick={() => toggle(a.id)}
                  aria-expanded={expanded}
                  className="flex w-full cursor-pointer items-start justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dotColor(tier)}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10.5px] text-[#99A1AF]">
                          {a.id}
                        </span>
                        {statusBadge(a)}
                        <Badge tone="neutral">{a.category}</Badge>
                        {a.affectedFinancialYears.length > 0 && (
                          <span className="font-mono text-[10.5px] text-[#6B7280]">
                            {a.affectedFinancialYears
                              .map(formatFinancialYearDisplay)
                              .join(', ')}
                          </span>
                        )}
                      </div>
                      <h3 className="text-[15px] font-medium text-[#0D0D0E]">
                        {a.title}
                      </h3>
                      {a.affectedFilingIds.length > 0 && (
                        <p className="mt-1 font-mono text-[11px] text-[#99A1AF]">
                          Ref: {a.affectedFilingIds.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="mt-1 shrink-0 text-[#99A1AF]">
                    {expanded ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {expanded && (
                  <div className="border-t border-[#F3F4F6] bg-[#F9FAFB] px-5 py-5 pl-10 text-[13px] leading-[1.6] text-[#364153]">
                    <div className="grid gap-5 md:grid-cols-2">
                      <div>
                        <h4 className="text-[10.5px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                          What was detected
                        </h4>
                        <p className="mt-1.5">{a.observed}</p>
                      </div>
                      <div>
                        <h4 className="text-[10.5px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                          Why it matters
                        </h4>
                        <p className="mt-1.5">{a.whyItMatters}</p>
                      </div>
                      <div>
                        <h4 className="text-[10.5px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                          Engine handling &amp; status
                        </h4>
                        <p className="mt-1.5">{a.actionTaken}</p>
                        <p className="mt-1.5 font-medium text-[#0D0D0E]">
                          {a.resolutionNote}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-[10.5px] font-semibold tracking-[0.08em] text-[#6B7280] uppercase">
                          What can &amp; cannot be concluded
                        </h4>
                        <p className="mt-1.5">
                          <strong className="font-medium text-[#0D0D0E]">
                            Can conclude:
                          </strong>{' '}
                          {conclusion.canConclude}
                        </p>
                        <p className="mt-1.5">
                          <strong className="font-medium text-[#0D0D0E]">
                            Cannot conclude:
                          </strong>{' '}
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
      </div>
    </section>
  );
}
