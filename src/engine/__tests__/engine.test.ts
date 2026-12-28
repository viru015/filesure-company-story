import { describe, expect, it } from 'vitest';
import dataset from '../../../data/filings.json';
import {
  analyzeFilings,
  calculatePctChange,
  calculateProfitMargin,
  formatExactInr,
  formatFinancialYearDisplay,
  formatInrCompact,
  getMissingFinancialYears,
  normalizeToInr,
  parseFilingDate,
  parseFinancialUnit,
  parseFinancialYearStart,
} from '../index';

describe('Unit normalization & formatting', () => {
  it('parses known financial unit aliases', () => {
    expect(parseFinancialUnit('rupees')).toBe('rupees');
    expect(parseFinancialUnit('INR')).toBe('rupees');
    expect(parseFinancialUnit('lakhs')).toBe('lakhs');
    expect(parseFinancialUnit('Lakh')).toBe('lakhs');
    expect(parseFinancialUnit('crores')).toBe('crores');
    expect(parseFinancialUnit('Cr')).toBe('crores');
    expect(parseFinancialUnit('millions')).toBeNull();
    expect(parseFinancialUnit(null)).toBeNull();
  });

  it('converts rupees, lakhs, and crores accurately without floating-point noise', () => {
    expect(normalizeToInr(1_840_000, 'rupees')).toBe(1_840_000);
    expect(normalizeToInr(214.7, 'lakhs')).toBe(21_470_000);
    expect(normalizeToInr(6.38, 'crores')).toBe(63_800_000);
    expect(normalizeToInr(-22.6, 'lakhs')).toBe(-2_260_000);
    expect(normalizeToInr(10, null)).toBeNull();
  });

  it('formats INR compactly and exactly using Indian grouping', () => {
    expect(formatExactInr(112_460_000)).toBe('₹11,24,60,000');
    expect(formatExactInr(-310_000)).toBe('−₹3,10,000');
    expect(formatInrCompact(112_460_000)).toBe('₹11.25 Cr');
    expect(formatInrCompact(9_640_000)).toBe('₹96.40 L');
    expect(formatInrCompact(-2_260_000)).toBe('−₹22.60 L');
    expect(formatInrCompact(77_000)).toBe('₹77,000');
  });
});

describe('Date & financial year parsing', () => {
  it('normalizes both ISO and DD/MM/YYYY dates', () => {
    expect(parseFilingDate('2019-10-29')).toMatchObject({
      isoDate: '2019-10-29',
      format: 'ISO',
      valid: true,
    });
    expect(parseFilingDate('29/10/2019')).toMatchObject({
      isoDate: '2019-10-29',
      format: 'DD/MM/YYYY',
      valid: true,
    });
    expect(parseFilingDate('2020-02-30').valid).toBe(false);
    expect(parseFilingDate('not-a-date').valid).toBe(false);
  });

  it('parses Indian financial years and identifies missing periods', () => {
    expect(parseFinancialYearStart('2016-17')).toBe(2016);
    expect(parseFinancialYearStart('2021–22')).toBe(2021);
    expect(parseFinancialYearStart('2021-24')).toBeNull();
    expect(formatFinancialYearDisplay('2021-22')).toBe('FY 2021–22');
    expect(getMissingFinancialYears([2016, 2017, 2018, 2019, 2021, 2022])).toEqual(['2020-21']);
  });
});

describe('Financial math edge cases', () => {
  it('handles profit margin and division by zero', () => {
    expect(calculateProfitMargin(100, 10)).toBeCloseTo(10, 5);
    expect(calculateProfitMargin(0, 10)).toBeNull();
    expect(calculateProfitMargin(100, -15)).toBeCloseTo(-15, 5);
    expect(calculateProfitMargin(null, 10)).toBeNull();
  });

  it('handles negative and zero denominators in % change', () => {
    expect(calculatePctChange(100, 0)).toEqual({
      pct: null,
      note: 'Not meaningful — prior period base is zero',
    });
    expect(calculatePctChange(410_000, -310_000)).toEqual({
      pct: null,
      note: 'Swung from loss to profit',
    });
    expect(calculatePctChange(-100, -200)).toEqual({
      pct: null,
      note: 'Loss narrowed (negative base)',
    });
    expect(calculatePctChange(150, 100).pct).toBeCloseTo(50, 5);
  });
});

describe('Full dataset analysis — Tarangini Packaging Private Limited', () => {
  const result = analyzeFilings(dataset);

  it('parses dataset cleanly and deduplicates S1081', () => {
    expect(result.ok).toBe(true);
    expect(result.company.name).toBe('Tarangini Packaging Private Limited');
    expect(result.company.isFictional).toBe(true);
    expect(result.company.totalRawFilings).toBe(19);
    expect(result.company.totalUniqueFilings).toBe(18);
    expect(result.company.duplicateCount).toBe(1);

    const s1081Rows = result.rawFilings.filter((f) => f.id === 'S1081');
    expect(s1081Rows).toHaveLength(2);
    expect(s1081Rows.filter((f) => f.isDuplicate)).toHaveLength(1);
    expect(result.uniqueFilings.filter((f) => f.id === 'S1081')).toHaveLength(1);
  });

  it('tracks board transition from Arvind Rao to Farah Khan', () => {
    expect(result.company.initialDirectors).toEqual(['Meera Joshi', 'Arvind Rao']);
    expect(result.company.currentDirectors).toEqual(['Meera Joshi', 'Farah Khan']);
    expect(result.company.initialCapitalInr).toBe(100_000);
    expect(result.company.totalRaisedInr).toBe(4_500_000);
    expect(result.company.totalSharesAllotted).toBe(15_000);
  });

  it('selects revised FY 2021-22 filing (S1171) and preserves original (S1166)', () => {
    const fy2122 = result.annualSeries.find((r) => r.financialYear === '2021-22')!;
    expect(fy2122.isRevised).toBe(true);
    expect(fy2122.primaryFiling?.id).toBe('S1171');
    expect(fy2122.revenueInr).toBe(41_290_000);
    expect(fy2122.profitInr).toBe(2_980_000);
    expect(fy2122.supersededFilings).toHaveLength(1);
    expect(fy2122.supersededFilings[0].id).toBe('S1166');
    expect(fy2122.supersededFilings[0].revenueInr).toBe(40_290_000);
    expect(fy2122.comparison.skipsMissingPeriod).toBe(true);
    expect(fy2122.comparison.skippedYears).toEqual(['2020-21']);
  });

  it('represents missing FY 2020-21 explicitly as missing, never zero', () => {
    const fy2021 = result.annualSeries.find((r) => r.financialYear === '2020-21')!;
    expect(fy2021.isMissing).toBe(true);
    expect(fy2021.revenueInr).toBeNull();
    expect(fy2021.profitInr).toBeNull();
    expect(result.company.missingYears).toEqual(['2020-21']);
  });

  it('verifies normalized INR figures across every reported year', () => {
    const byFy = Object.fromEntries(
      result.annualSeries.map((r) => [r.financialYear, r]),
    );
    expect(byFy['2016-17'].revenueInr).toBe(1_840_000);
    expect(byFy['2016-17'].profitInr).toBe(-310_000);
    expect(byFy['2017-18'].revenueInr).toBe(9_640_000);
    expect(byFy['2017-18'].profitInr).toBe(410_000);
    expect(byFy['2018-19'].revenueInr).toBe(21_470_000);
    expect(byFy['2018-19'].profitInr).toBe(1_820_000);
    expect(byFy['2019-20'].revenueInr).toBe(19_830_000);
    expect(byFy['2019-20'].profitInr).toBe(-2_260_000);
    expect(byFy['2021-22'].revenueInr).toBe(41_290_000);
    expect(byFy['2021-22'].profitInr).toBe(2_980_000);
    expect(byFy['2022-23'].revenueInr).toBe(63_800_000);
    expect(byFy['2022-23'].profitInr).toBe(5_400_000);
    // S1239 preserved strictly as filed (lakhs) AND flagged!
    expect(byFy['2023-24'].revenueInr).toBe(891_000);
    expect(byFy['2023-24'].profitInr).toBe(77_000);
    expect(byFy['2023-24'].hasSuspectedUnitError).toBe(true);
    expect(byFy['2024-25'].revenueInr).toBe(112_460_000);
    expect(byFy['2024-25'].profitInr).toBe(10_230_000);
  });

  it('computes clean reference growth when prior year has suspected unit error', () => {
    expect(result.summary.referenceComparison).not.toBeNull();
    expect(result.summary.referenceComparison?.baseYear).toBe('2022-23');
    expect(result.summary.referenceComparison?.targetYear).toBe('2024-25');
    expect(result.summary.referenceComparison?.revenuePctChange).toBeCloseTo(76.2696, 2);
  });

  it('detects all key anomalies including loan contradiction and S1239 unit error', () => {
    const titles = result.anomalies.map((a) => a.title);
    expect(titles.some((t) => t.includes('S1239'))).toBe(true);
    expect(titles.some((t) => t.includes('Loan repayment precedes registration'))).toBe(true);
    expect(titles.some((t) => t.includes('S1081'))).toBe(true);
    expect(titles.some((t) => t.includes('FY 2020–21'))).toBe(true);
    expect(titles.some((t) => t.includes('Revised FY 2021–22'))).toBe(true);
    expect(titles.some((t) => t.includes('Mixed financial units'))).toBe(true);
    expect(titles.some((t) => t.includes('Inconsistent filing date format'))).toBe(true);
    expect(titles.some((t) => t.includes('out of chronological date order'))).toBe(true);
    expect(titles.some((t) => t.includes('Net loss reported in FY 2016–17'))).toBe(true);
    expect(titles.some((t) => t.includes('Net loss reported in FY 2019–20'))).toBe(true);
  });

  it('sorts timeline strictly chronologically by filing date', () => {
    const dated = result.timeline.filter((e) => e.filedDate !== null);
    for (let i = 1; i < dated.length; i++) {
      expect(dated[i].filedDate! >= dated[i - 1].filedDate!).toBe(true);
    }
    // S1190 (2019-06-30) must appear before S1102 (2020-01-20)
    const repIdx = result.timeline.findIndex((e) => e.filingId === 'S1190');
    const regIdx = result.timeline.findIndex((e) => e.filingId === 'S1102');
    expect(repIdx).toBeGreaterThan(-1);
    expect(regIdx).toBeGreaterThan(repIdx);
  });
});

describe('Resilience & edge cases', () => {
  it('handles malformed JSON gracefully', () => {
    const res = analyzeFilings('{ bad json ');
    expect(res.ok).toBe(false);
    expect(res.fatalError).toMatch(/Malformed JSON/i);
  });

  it('handles empty filings array gracefully', () => {
    const res = analyzeFilings({ company: 'Empty Corp', filings: [] });
    expect(res.ok).toBe(true);
    expect(res.rawFilings).toHaveLength(0);
    expect(res.summary.totalReportedPeriods).toBe(0);
  });

  it('flags unknown units and preserves unknown filing types', () => {
    const res = analyzeFilings({
      company: 'Edge Case Co',
      filings: [
        {
          id: 'X1',
          form: 'Accounts',
          filed: '2024-10-01',
          financial_year: '2023-24',
          unit: 'billions',
          revenue: 5,
          profit: 1,
        },
        {
          id: 'X2',
          form: 'Special Resolution',
          filed: '2024-11-01',
          financial_year: null,
          custom_field: 'preserved',
        },
      ],
    });
    expect(res.validationIssues.some((i) => i.code === 'UNKNOWN_UNIT')).toBe(true);
    expect(res.validationIssues.some((i) => i.code === 'UNKNOWN_FORM_TYPE')).toBe(true);
    const x1 = res.rawFilings.find((f) => f.id === 'X1')!;
    expect(x1.revenueInr).toBeNull();
    const x2 = res.rawFilings.find((f) => f.id === 'X2')!;
    expect(x2.extraFields.custom_field).toBe('preserved');
  });

  it('handles large datasets deterministically without crashing', () => {
    const filings = Array.from({ length: 500 }, (_, i) => ({
      id: `L${i + 1}`,
      form: 'Annual return',
      filed: `2020-01-${String((i % 28) + 1).padStart(2, '0')}`,
      financial_year: '2019-20',
      shareholders: i + 1,
    }));
    const res = analyzeFilings({ company: 'Bulk Test Ltd', filings });
    expect(res.ok).toBe(true);
    expect(res.company.totalUniqueFilings).toBe(500);
  });
});
