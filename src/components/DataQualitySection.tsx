import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Info, ShieldAlert } from 'lucide-react';
import type { AnomalyRecord, AnomalySeverity } from '../engine/types';
import { Badge } from './Badge';

interface DataQualitySectionProps {
  anomalies: AnomalyRecord[];
}

type ClassificationFilter = 'all' | 'data-error' | 'data-quality' | 'business-event';

function severityTone(severity: AnomalySeverity): 'red' | 'amber' | 'navy' | 'neutral' {
  switch (severity) {
    case 'critical':
      return 'red';
    case 'high':
      return 'red';
    case 'medium':
      return 'amber';
    case 'info':
      return 'navy';
  }
}

function statusBadge(status: AnomalyRecord['status']) {
  switch (status) {
    case 'resolved':
      return (
        <Badge tone="green">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          Resolved
        </Badge>
      );
    case 'unresolved':
      return (
        <Badge tone="red">
          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          Unresolved
        </Badge>
      );
    case 'noted':
      return (
        <Badge tone="navy">
          <Info className="h-3 w-3" aria-hidden="true" />
          Noted Event
        </Badge>
      );
  }
}

export function DataQualitySection({ anomalies }: DataQualitySectionProps) {
  const [filter, setFilter] = useState<ClassificationFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    // Expand critical unresolved anomalies by default for immediate clarity
    return new Set(
      anomalies.filter((a) => a.severity === 'critical').map((a) => a.id),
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

  const resolvedCount = anomalies.filter((a) => a.status === 'resolved').length;
  const unresolvedCount = anomalies.filter((a) => a.status === 'unresolved').length;
  const notedCount = anomalies.filter((a) => a.status === 'noted').length;

  const byCategory = anomalies.reduce<Record<string, number>>((acc, a) => {
    acc[a.category] = (acc[a.category] ?? 0) + 1;
    return acc;
  }, {});

  const visible = anomalies.filter((a) =>
    filter === 'all' ? true : a.classification === filter,
  );

  return (
    <section
      id="data-quality"
      aria-labelledby="data-quality-heading"
      className="border-t border-[#E3E0D8] py-10"
    >
      <div className="mb-6">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-[#9B2323] uppercase">
          Audit &amp; Anomaly Registry
        </p>
        <h2
          id="data-quality-heading"
          className="mt-1 font-serif text-[32px] leading-tight text-[#0F1E33]"
        >
          Hidden Problems &amp; Data Quality
        </h2>
        <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-[#5A6577]">
          Every filing was audited deterministically. Actual data errors are kept strictly distinct from unusual but potentially legitimate business events (such as early startup losses or high percentage growth off a small base).
        </p>
      </div>

      {/* Summary counts */}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="editorial-card rounded-sm border-l-4 border-l-[#9B2323] p-4">
          <div className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
            Unresolved Issues
          </div>
          <div className="tabular-nums mt-1 text-2xl font-semibold text-[#9B2323]">
            {unresolvedCount}
          </div>
          <p className="mt-1 text-[11.5px] text-[#5A6577]">
            Require source documents or MCA verification
          </p>
        </div>

        <div className="editorial-card rounded-sm border-l-4 border-l-[#165B40] p-4">
          <div className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
            Resolved in Engine
          </div>
          <div className="tabular-nums mt-1 text-2xl font-semibold text-[#165B40]">
            {resolvedCount}
          </div>
          <p className="mt-1 text-[11.5px] text-[#5A6577]">
            Handled deterministically with audit trail preserved
          </p>
        </div>

        <div className="editorial-card rounded-sm border-l-4 border-l-[#0F1E33] p-4">
          <div className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
            Business Events Noted
          </div>
          <div className="tabular-nums mt-1 text-2xl font-semibold text-[#0F1E33]">
            {notedCount}
          </div>
          <p className="mt-1 text-[11.5px] text-[#5A6577]">
            Losses or large swings — not labeled misconduct
          </p>
        </div>
      </div>

      {/* Category breakdown strip */}
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#475365]">
        <span className="font-medium text-[#0F1E33]">By category:</span>
        {Object.entries(byCategory).map(([cat, count]) => (
          <span
            key={cat}
            className="rounded-sm border border-[#E3E0D8] bg-white px-2 py-0.5 text-[11.5px]"
          >
            {cat} <strong className="tabular-nums ml-1 text-[#0F1E33]">{count}</strong>
          </span>
        ))}
      </div>

      {/* Filter buttons */}
      <div
        role="tablist"
        aria-label="Filter anomaly registry"
        className="mb-4 flex flex-wrap gap-1.5"
      >
        {(
          [
            { key: 'all', label: `All (${anomalies.length})` },
            {
              key: 'data-error',
              label: `Data Errors (${anomalies.filter((a) => a.classification === 'data-error').length})`,
            },
            {
              key: 'data-quality',
              label: `Data Quality (${anomalies.filter((a) => a.classification === 'data-quality').length})`,
            },
            {
              key: 'business-event',
              label: `Business Events (${anomalies.filter((a) => a.classification === 'business-event').length})`,
            },
          ] as Array<{ key: ClassificationFilter; label: string }>
        ).map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(item.key)}
              className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#0F1E33] bg-[#0F1E33] text-white'
                  : 'border-[#DCD8CE] bg-white text-[#475365] hover:text-[#0F1E33]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Expandable anomaly cards */}
      <div className="space-y-2.5">
        {visible.map((a) => {
          const expanded = expandedIds.has(a.id);
          return (
            <article
              key={a.id}
              className={`rounded-sm border transition-colors ${
                a.severity === 'critical'
                  ? 'border-[#E8B8B8] bg-[#FFFDFD]'
                  : 'editorial-card'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(a.id)}
                aria-expanded={expanded}
                className="flex w-full cursor-pointer items-start justify-between gap-3 p-4 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10.5px] font-medium text-[#5A6577]">
                      {a.id}
                    </span>
                    <Badge tone={severityTone(a.severity)}>
                      {a.severity.toUpperCase()}
                    </Badge>
                    <Badge tone="neutral">{a.category}</Badge>
                    {statusBadge(a.status)}
                  </div>
                  <h3 className="text-[14.5px] font-semibold text-[#0F1E33]">
                    {a.title}
                  </h3>
                  {a.affectedFilingIds.length > 0 && (
                    <p className="mt-1 font-mono text-[11px] text-[#5A6577]">
                      Affected filings: {a.affectedFilingIds.join(', ')}
                    </p>
                  )}
                </div>

                <span className="mt-1 shrink-0 text-[#5A6577]">
                  {expanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              </button>

              {expanded && (
                <div className="grid gap-4 border-t border-[#ECE9E2] bg-[#FAF9F6] px-4 py-4 text-[13px] leading-relaxed text-[#334155] sm:grid-cols-2">
                  <div>
                    <h4 className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
                      What was observed
                    </h4>
                    <p className="mt-1">{a.observed}</p>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
                      Why it matters
                    </h4>
                    <p className="mt-1">{a.whyItMatters}</p>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
                      What this app did
                    </h4>
                    <p className="mt-1">{a.actionTaken}</p>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-semibold tracking-wide text-[#5A6577] uppercase">
                      Status
                    </h4>
                    <p className="mt-1 font-medium text-[#0F1E33]">{a.resolutionNote}</p>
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
