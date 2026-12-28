export type FinancialUnit = 'rupees' | 'lakhs' | 'crores';

export type DateFormatDetected = 'ISO' | 'DD/MM/YYYY' | 'UNKNOWN';

export type FilingFormType =
  | 'Incorporation'
  | 'Accounts'
  | 'Annual return'
  | 'Share allotment'
  | 'Loan registered'
  | 'Loan repaid'
  | 'Director left'
  | 'Director joined'
  | 'Unknown';

export interface RawFiling {
  id?: unknown;
  form?: unknown;
  filed?: unknown;
  financial_year?: unknown;
  unit?: unknown;
  revenue?: unknown;
  profit?: unknown;
  directors?: unknown;
  capital_inr?: unknown;
  shareholders?: unknown;
  shares?: unknown;
  raised_inr?: unknown;
  lender?: unknown;
  amount_inr?: unknown;
  name?: unknown;
  note?: unknown;
  [key: string]: unknown;
}

export interface RawDataset {
  note?: unknown;
  company?: unknown;
  filings?: unknown;
}

export interface NormalizedFiling {
  /** Stable internal index for React keys and audit tracing */
  rowIndex: number;
  id: string;
  rawForm: string;
  form: FilingFormType;
  filedRaw: string;
  /** Normalized YYYY-MM-DD string, or null if invalid/missing */
  filedDate: string | null;
  /** Epoch ms (UTC midnight) for deterministic sorting */
  filedTimestamp: number | null;
  dateFormat: DateFormatDetected;
  financialYear: string | null;
  financialYearStart: number | null;

  // Normalized monetary amounts in INR
  rawUnit: string | null;
  unit: FinancialUnit | null;
  unitValid: boolean;
  revenueRaw: number | null;
  profitRaw: number | null;
  revenueInr: number | null;
  profitInr: number | null;
  capitalInr: number | null;
  raisedInr: number | null;
  loanAmountInr: number | null;

  // Non-monetary metadata
  directors: string[] | null;
  directorName: string | null;
  shareholders: number | null;
  shares: number | null;
  lender: string | null;
  note: string | null;

  // Deduplication & revision tracking
  isDuplicate: boolean;
  duplicateOfIndex: number | null;
  isRevised: boolean;
  isSuperseded: boolean;
  supersededById: string | null;
  supersedesIds: string[];

  // Extra unknown fields preserved so nothing is silently dropped
  extraFields: Record<string, unknown>;
}

export interface YearComparison {
  previousYear: string | null;
  /** True when one or more financial years are missing between compared periods */
  skipsMissingPeriod: boolean;
  skippedYears: string[];
  revenueDeltaInr: number | null;
  revenuePctChange: number | null;
  revenueNote: string | null;
  profitDeltaInr: number | null;
  profitPctChange: number | null;
  profitNote: string | null;
}

export interface AnnualFinancialRecord {
  financialYear: string;
  startYear: number;
  isMissing: boolean;
  /** Primary filing used for reported numbers (revised filing if revised) */
  primaryFiling: NormalizedFiling | null;
  /** All unique accounts filings for this FY (for audit history) */
  allAccountsFilings: NormalizedFiling[];
  supersededFilings: NormalizedFiling[];
  annualReturnFiling: NormalizedFiling | null;
  isRevised: boolean;
  hasSuspectedUnitError: boolean;
  revenueInr: number | null;
  profitInr: number | null;
  profitMarginPct: number | null;
  shareholders: number | null;
  comparison: YearComparison;
}

export type AnomalySeverity = 'critical' | 'high' | 'medium' | 'info';

export type AnomalyCategory =
  | 'Data Integrity'
  | 'Unit & Scale'
  | 'Chronology'
  | 'Revision & Restatement'
  | 'Missing Period'
  | 'Financial Performance';

export type AnomalyStatus = 'resolved' | 'unresolved' | 'noted';

export interface AnomalyRecord {
  id: string;
  title: string;
  severity: AnomalySeverity;
  category: AnomalyCategory;
  status: AnomalyStatus;
  /** Distinguishes genuine data errors from unusual but potentially legitimate business activity */
  classification: 'data-error' | 'data-quality' | 'business-event';
  affectedFilingIds: string[];
  affectedFinancialYears: string[];
  observed: string;
  whyItMatters: string;
  actionTaken: string;
  resolutionNote: string;
}

export type TimelineCategory =
  | 'incorporation'
  | 'accounts'
  | 'accounts-revised'
  | 'annual-return'
  | 'fundraising'
  | 'loan'
  | 'governance'
  | 'missing-period'
  | 'other';

export interface TimelineEvent {
  id: string;
  sortDate: string;
  sortOrder: number;
  filedDate: string | null;
  filedRaw: string | null;
  financialYear: string | null;
  category: TimelineCategory;
  title: string;
  summary: string;
  filingId: string | null;
  badge: string | null;
  badgeTone: 'neutral' | 'green' | 'amber' | 'red' | 'navy';
  highlightValue: string | null;
  isAnomaly: boolean;
  anomalyIds: string[];
}

export interface CompanyOverview {
  name: string;
  datasetNote: string | null;
  isFictional: boolean;
  incorporationDate: string | null;
  initialDirectors: string[];
  currentDirectors: string[];
  initialCapitalInr: number | null;
  latestShareholders: number | null;
  latestShareholdersYear: string | null;
  totalSharesAllotted: number | null;
  totalRaisedInr: number | null;
  reportingRange: string | null;
  latestFinancialYear: string | null;
  totalRawFilings: number;
  totalUniqueFilings: number;
  duplicateCount: number;
  missingYears: string[];
  reportedPeriodsCount: number;
}

export interface FinancialSummary {
  latestYear: string | null;
  latestRevenueInr: number | null;
  latestProfitInr: number | null;
  latestProfitMarginPct: number | null;
  latestGrowthPct: number | null;
  latestGrowthNote: string | null;
  latestComparisonYear: string | null;
  /** Two-year comparison (FY 2024-25 vs FY 2022-23) when latest prior FY has a suspected unit error */
  referenceComparison: {
    baseYear: string;
    targetYear: string;
    revenuePctChange: number;
    profitPctChange: number | null;
    note: string;
  } | null;
  overallTrendLabel: string;
  positiveProfitYears: string[];
  negativeProfitYears: string[];
  totalReportedPeriods: number;
  missingPeriods: string[];
}

export interface ValidationIssue {
  code: string;
  message: string;
  rowIndex?: number;
}

export interface AnalysisResult {
  ok: boolean;
  fatalError: string | null;
  validationIssues: ValidationIssue[];
  company: CompanyOverview;
  summary: FinancialSummary;
  narrativeSummary: string;
  rawFilings: NormalizedFiling[];
  uniqueFilings: NormalizedFiling[];
  annualSeries: AnnualFinancialRecord[];
  anomalies: AnomalyRecord[];
  timeline: TimelineEvent[];
}
