import { useMemo } from 'react';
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
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface AppProps {
  /** Optional dataset override (useful for testing edge cases & error states) */
  dataset?: unknown;
}

export default function App({ dataset = rawDataset }: AppProps) {
  const result = useMemo(() => analyzeFilings(dataset), [dataset]);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#0F1E33]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header isFictional={result.company.isFictional} />

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        {!result.ok ? (
          <div
            role="alert"
            className="mt-12 rounded-sm border border-[#E8B8B8] bg-[#FFF8F8] p-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9B2323]" aria-hidden="true" />
              <div>
                <h1 className="font-serif text-2xl text-[#0F1E33]">
                  Unable to process filings dataset
                </h1>
                <p className="mt-1 text-sm text-[#6E2626]">{result.fatalError}</p>
              </div>
            </div>
          </div>
        ) : result.rawFilings.length === 0 ? (
          <div
            role="status"
            className="mt-12 rounded-sm border border-[#E3E0D8] bg-white p-8 text-center"
          >
            <h1 className="font-serif text-2xl text-[#0F1E33]">
              {result.company.name}
            </h1>
            <p className="mt-2 text-sm text-[#5A6577]">
              No filings are present in this dataset. Upload or provide a valid MCA-style JSON extract to generate the company story.
            </p>
          </div>
        ) : (
          <>
            <CompanyOverviewSection
              company={result.company}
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

      <footer className="border-t border-[#E3E0D8] bg-[#F0EEE8] py-8">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 text-xs text-[#475365] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0F1E33]" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#0F1E33]">FileSure | Company Story</strong>{' '}
              — Independent take-home engineering assessment
            </span>
          </div>
          <p className="max-w-md sm:text-right">
            All company details and figures in this dataset are fictional and provided solely for evaluation. Calculations run deterministically in the browser with no external APIs.
          </p>
        </div>
      </footer>
    </div>
  );
}
