import { detectAnomalies } from './anomalies';
import {
  buildAnnualSeries,
  buildFinancialSummary,
  deduplicateFilings,
  resolveRevisedAccounts,
} from './financials';
import { buildCompanyOverview, buildNarrativeSummary, buildTimeline } from './narrative';
import { parseAndValidateDataset } from './schema';
import type { AnalysisResult } from './types';

export function analyzeFilings(input: unknown): AnalysisResult {
  const parsed = parseAndValidateDataset(input);

  if (!parsed.ok) {
    return {
      ok: false,
      fatalError: parsed.fatalError,
      validationIssues: parsed.validationIssues,
      company: {
        name: parsed.companyName,
        datasetNote: parsed.datasetNote,
        isFictional: false,
        incorporationDate: null,
        initialDirectors: [],
        currentDirectors: [],
        initialCapitalInr: null,
        latestShareholders: null,
        latestShareholdersYear: null,
        totalSharesAllotted: null,
        totalRaisedInr: null,
        reportingRange: null,
        latestFinancialYear: null,
        totalRawFilings: 0,
        totalUniqueFilings: 0,
        duplicateCount: 0,
        missingYears: [],
        reportedPeriodsCount: 0,
      },
      summary: {
        latestYear: null,
        latestRevenueInr: null,
        latestProfitInr: null,
        latestProfitMarginPct: null,
        latestGrowthPct: null,
        latestGrowthNote: null,
        latestComparisonYear: null,
        referenceComparison: null,
        overallTrendLabel: 'Unavailable',
        positiveProfitYears: [],
        negativeProfitYears: [],
        totalReportedPeriods: 0,
        missingPeriods: [],
      },
      narrativeSummary: parsed.fatalError ?? 'Unable to analyze filings dataset.',
      rawFilings: [],
      uniqueFilings: [],
      annualSeries: [],
      anomalies: [],
      timeline: [],
    };
  }

  const { allFilings, uniqueFilings, duplicatePairs, conflictingIdPairs } =
    deduplicateFilings(parsed.filings);

  resolveRevisedAccounts(uniqueFilings);

  const { annualSeries, suspectedUnitIds } = buildAnnualSeries(uniqueFilings);
  const summary = buildFinancialSummary(annualSeries);
  const anomalies = detectAnomalies({
    allFilings,
    uniqueFilings,
    duplicatePairs,
    conflictingIdPairs,
    annualSeries,
    suspectedUnitIds,
  });

  const company = buildCompanyOverview(
    parsed.companyName,
    parsed.datasetNote,
    allFilings,
    uniqueFilings,
    annualSeries,
  );

  const narrativeSummary = buildNarrativeSummary(
    company,
    summary,
    annualSeries,
    anomalies,
  );

  const timeline = buildTimeline(uniqueFilings, annualSeries, anomalies);

  return {
    ok: true,
    fatalError: null,
    validationIssues: parsed.validationIssues,
    company,
    summary,
    narrativeSummary,
    rawFilings: allFilings,
    uniqueFilings,
    annualSeries,
    anomalies,
    timeline,
  };
}

export * from './types';
export * from './units';
export * from './dates';
export * from './schema';
export * from './financials';
export * from './anomalies';
export * from './narrative';
