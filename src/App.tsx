import { useMemo } from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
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
    <div className="min-h-screen bg-white text-[#0D0D0E]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header isFictional={result.company.isFictional} />

      <main id="main-content">
        {!result.ok ? (
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8">
            <div
              role="alert"
              className="rounded-[16px] border border-[#FECACA] bg-[#FEF2F2] p-6"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]"
                  aria-hidden="true"
                />
                <div>
                  <h1 className="font-serif text-[28px] text-[#0D0D0E]">
                    Unable to process filings dataset
                  </h1>
                  <p className="mt-1 text-[14px] text-[#7F1D1D]">{result.fatalError}</p>
                </div>
              </div>
            </div>
          </div>
        ) : result.rawFilings.length === 0 ? (
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8">
            <div
              role="status"
              className="rounded-[20px] border border-[#E5E7EB] bg-[#F9FAFB] p-10 text-center"
            >
              <h1 className="font-serif text-[32px] font-light text-[#0D0D0E]">
                {result.company.name}
              </h1>
              <p className="mt-2 text-[14px] text-[#6B7280]">
                No filings are present in this dataset. Provide a valid MCA-style JSON extract to generate the company story.
              </p>
            </div>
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

            <FinancialHighlights
              summary={result.summary}
              annualSeries={result.annualSeries}
            />

            <FinancialChart annualSeries={result.annualSeries} />

            <CompanyTimeline events={result.timeline} />

            <DataQualitySection anomalies={result.anomalies} />

            <FilingRegister
              rawFilings={result.rawFilings}
              annualSeries={result.annualSeries}
            />

            <MethodologySection anomalies={result.anomalies} />

            {/* Sequence-style luminous periwinkle mesh Final Summary CTA card */}
            <section className="mx-auto max-w-[1200px] px-5 pt-6 pb-20 sm:px-8">
              <div className="seq-mesh-card px-6 py-14 text-center sm:px-12 sm:py-20">
                <h2 className="mx-auto max-w-[18ch] font-serif text-[36px] leading-[1.04] font-light tracking-[-0.02em] text-[#0D0D0E] sm:text-[52px]">
                  Every figure verified back to the source filing.
                </h2>
                <p className="mx-auto mt-4 max-w-[50ch] text-[15px] font-light text-[#4A5565]">
                  Inspect raw filing strings, duplicate detection, and unresolved anomalies in one deterministic dossier.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <a href="#filings" className="seq-btn-primary h-[42px] px-5">
                    Open Filing Explorer
                  </a>
                  <a
                    href="#overview"
                    className="inline-flex items-center gap-1 px-3 py-2 text-[14px] font-medium text-[#0D0D0E] hover:opacity-70"
                  >
                    Back to top
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-5 px-5 text-[12px] text-[#6B7280] sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="3" stroke="#0D0D0E" strokeWidth="1.7" />
              <circle cx="16" cy="8" r="3" stroke="#0D0D0E" strokeWidth="1.7" />
              <circle cx="8" cy="16" r="3" stroke="#0D0D0E" strokeWidth="1.7" />
              <circle cx="16" cy="16" r="3" fill="#4F39F6" />
            </svg>
            <span>
              <strong className="font-semibold text-[#0D0D0E]">FileSure</strong> · Company Story dossier ·{' '}
              <a href="./chat/" className="underline decoration-[#4F39F6]/40 underline-offset-2 hover:text-[#0D0D0E]">
                AI Chat Log
              </a>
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
