import { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import rawDataset from '../data/filings.json';
import { CompanyOverviewSection } from './components/CompanyOverviewSection';
import { CompanyTimeline } from './components/CompanyTimeline';
import { DataQualitySection } from './components/DataQualitySection';
import { FilingRegister } from './components/FilingRegister';
import { FinancialChart } from './components/FinancialChart';
import { FinancialHighlights } from './components/FinancialHighlights';
import { Header } from './components/Header';
import { MethodologySection } from './components/MethodologySection';
import { analyzeFilings } from './engine';

interface AppProps {
  /** Optional dataset override (useful for testing edge cases & error states) */
  dataset?: unknown;
}

export default function App({ dataset = rawDataset }: AppProps) {
  const result = useMemo(() => analyzeFilings(dataset), [dataset]);

  return (
    <div className="min-h-screen bg-[var(--fs-bg)] text-[var(--fs-ink)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header isFictional={result.company.isFictional} />

      <main
        id="main-content"
        className="mx-auto max-w-[1200px] px-5 pb-12 sm:px-8"
      >
        {!result.ok ? (
          <div
            role="alert"
            className="mt-14 rounded-[10px] border border-[var(--fs-danger-border)] bg-[var(--fs-danger-soft)] p-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--fs-danger)]"
                aria-hidden="true"
              />
              <div>
                <h1 className="font-serif text-[28px] text-[var(--fs-ink)]">
                  Unable to process filings dataset
                </h1>
                <p className="mt-1 text-[14px] text-[#6E2626]">{result.fatalError}</p>
              </div>
            </div>
          </div>
        ) : result.rawFilings.length === 0 ? (
          <div
            role="status"
            className="fs-card mt-14 p-10 text-center"
          >
            <h1 className="font-serif text-[28px] text-[var(--fs-ink)]">
              {result.company.name}
            </h1>
            <p className="mt-2 text-[14px] text-[var(--fs-ink-muted)]">
              No filings are present in this dataset. Provide a valid MCA-style JSON extract to generate the company story.
            </p>
          </div>
        ) : (
          <>
            <CompanyOverviewSection
              company={result.company}
              summary={result.summary}
              annualSeries={result.annualSeries}
              narrativeSummary={result.narrativeSummary}
              anomalies={result.anomalies}
            />

            <FinancialHighlights summary={result.summary} />

            <FinancialChart annualSeries={result.annualSeries} />

            <CompanyTimeline events={result.timeline} />

            <DataQualitySection anomalies={result.anomalies} />

            <FilingRegister
              rawFilings={result.rawFilings}
              annualSeries={result.annualSeries}
            />

            <MethodologySection anomalies={result.anomalies} />
          </>
        )}
      </main>

      <footer className="border-t border-[var(--fs-border)] bg-[var(--fs-bg-subtle)] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-5 px-5 text-[12px] text-[var(--fs-ink-muted)] sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--fs-ink)] text-white"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="12" height="2.4" rx="1" fill="currentColor" />
                <rect x="2" y="6.8" width="8.5" height="2.4" rx="1" fill="currentColor" />
                <rect x="2" y="11.6" width="5" height="2.4" rx="1" fill="#34D399" />
              </svg>
            </span>
            <span>
              <strong className="font-semibold text-[var(--fs-ink)]">
                FileSure Intelligence
              </strong>{' '}
              · Company Story dossier
            </span>
          </div>
          <p className="max-w-lg leading-relaxed sm:text-right">
            All company details and figures in this dataset are fictional and provided solely for evaluation. Calculations execute deterministically in the browser with no external APIs.
          </p>
        </div>
      </footer>
    </div>
  );
}
