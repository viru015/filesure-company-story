import { parseFilingDate, parseFinancialYearStart } from './dates';
import type { FilingFormType, NormalizedFiling, RawDataset, RawFiling, ValidationIssue } from './types';
import { normalizeToInr, parseFinancialUnit } from './units';

const KNOWN_FORMS: Record<string, FilingFormType> = {
  incorporation: 'Incorporation',
  accounts: 'Accounts',
  'annual return': 'Annual return',
  'share allotment': 'Share allotment',
  'loan registered': 'Loan registered',
  'loan repaid': 'Loan repaid',
  'director left': 'Director left',
  'director joined': 'Director joined',
};

const KNOWN_KEYS = new Set([
  'id',
  'form',
  'filed',
  'financial_year',
  'unit',
  'revenue',
  'profit',
  'directors',
  'capital_inr',
  'shareholders',
  'shares',
  'raised_inr',
  'lender',
  'amount_inr',
  'name',
  'note',
]);

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.replace(/,/g, '').trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function toStringOrNull(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

export interface ParsedDatasetResult {
  ok: boolean;
  fatalError: string | null;
  companyName: string;
  datasetNote: string | null;
  filings: NormalizedFiling[];
  validationIssues: ValidationIssue[];
}

export function parseAndValidateDataset(input: unknown): ParsedDatasetResult {
  let obj: unknown = input;

  if (typeof input === 'string') {
    try {
      obj = JSON.parse(input);
    } catch {
      return {
        ok: false,
        fatalError: 'Malformed JSON: unable to parse the supplied filings dataset.',
        companyName: 'Unknown Company',
        datasetNote: null,
        filings: [],
        validationIssues: [{ code: 'MALFORMED_JSON', message: 'Input string is not valid JSON.' }],
      };
    }
  }

  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    return {
      ok: false,
      fatalError: 'Invalid dataset structure: expected a JSON object containing a filings array.',
      companyName: 'Unknown Company',
      datasetNote: null,
      filings: [],
      validationIssues: [{ code: 'INVALID_ROOT', message: 'Root payload must be a JSON object.' }],
    };
  }

  const raw = obj as RawDataset;
  const validationIssues: ValidationIssue[] = [];

  const companyName = toStringOrNull(raw.company) ?? 'Unnamed Company';
  if (!toStringOrNull(raw.company)) {
    validationIssues.push({
      code: 'MISSING_COMPANY_NAME',
      message: 'Dataset is missing a company name.',
    });
  }

  const datasetNote = toStringOrNull(raw.note);

  if (!Array.isArray(raw.filings)) {
    return {
      ok: false,
      fatalError: 'Invalid dataset structure: "filings" must be an array.',
      companyName,
      datasetNote,
      filings: [],
      validationIssues: [
        ...validationIssues,
        { code: 'INVALID_FILINGS_ARRAY', message: '"filings" field is missing or not an array.' },
      ],
    };
  }

  const filings: NormalizedFiling[] = raw.filings.map((item, rowIndex) => {
    const f = (item && typeof item === 'object' && !Array.isArray(item)
      ? item
      : {}) as RawFiling;

    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      validationIssues.push({
        code: 'INVALID_FILING_ENTRY',
        message: `Row ${rowIndex + 1} is not a valid filing object.`,
        rowIndex,
      });
    }

    const id = toStringOrNull(f.id) ?? `ROW-${rowIndex + 1}`;
    if (!toStringOrNull(f.id)) {
      validationIssues.push({
        code: 'MISSING_FILING_ID',
        message: `Filing at row ${rowIndex + 1} is missing an id.`,
        rowIndex,
      });
    }

    const rawForm = toStringOrNull(f.form) ?? 'Unknown';
    const form = KNOWN_FORMS[rawForm.toLowerCase()] ?? 'Unknown';
    if (form === 'Unknown') {
      validationIssues.push({
        code: 'UNKNOWN_FORM_TYPE',
        message: `Filing ${id} has an unrecognized form type "${rawForm}".`,
        rowIndex,
      });
    }

    const filedRaw = toStringOrNull(f.filed) ?? '';
    const parsedDate = parseFilingDate(f.filed);
    if (!parsedDate.valid) {
      validationIssues.push({
        code: 'INVALID_FILING_DATE',
        message: `Filing ${id} has a missing or invalid filing date "${filedRaw}".`,
        rowIndex,
      });
    }

    const financialYear = toStringOrNull(f.financial_year);
    const financialYearStart = parseFinancialYearStart(financialYear);
    if (financialYear !== null && financialYearStart === null) {
      validationIssues.push({
        code: 'INVALID_FINANCIAL_YEAR',
        message: `Filing ${id} has an unrecognized financial year "${financialYear}".`,
        rowIndex,
      });
    }

    const rawUnit = toStringOrNull(f.unit);
    const unit = parseFinancialUnit(f.unit);
    const hasMonetaryAccountsFields = f.revenue !== undefined || f.profit !== undefined;
    const unitValid = !hasMonetaryAccountsFields || unit !== null;
    if (hasMonetaryAccountsFields && unit === null) {
      validationIssues.push({
        code: 'UNKNOWN_UNIT',
        message: `Filing ${id} has a missing or unsupported financial unit "${rawUnit ?? 'none'}".`,
        rowIndex,
      });
    }

    const revenueRaw = toFiniteNumber(f.revenue);
    const profitRaw = toFiniteNumber(f.profit);
    const revenueInr = normalizeToInr(revenueRaw, unit);
    const profitInr = normalizeToInr(profitRaw, unit);

    const capitalInr = toFiniteNumber(f.capital_inr);
    const raisedInr = toFiniteNumber(f.raised_inr);
    const loanAmountInr = toFiniteNumber(f.amount_inr);

    const directors = Array.isArray(f.directors)
      ? f.directors.map((d) => toStringOrNull(d)).filter((d): d is string => d !== null)
      : null;

    const extraFields: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(f)) {
      if (!KNOWN_KEYS.has(k)) {
        extraFields[k] = v;
      }
    }

    return {
      rowIndex,
      id,
      rawForm,
      form,
      filedRaw,
      filedDate: parsedDate.isoDate,
      filedTimestamp: parsedDate.timestamp,
      dateFormat: parsedDate.format,
      financialYear,
      financialYearStart,
      rawUnit,
      unit,
      unitValid,
      revenueRaw,
      profitRaw,
      revenueInr,
      profitInr,
      capitalInr,
      raisedInr,
      loanAmountInr,
      directors,
      directorName: toStringOrNull(f.name),
      shareholders: toFiniteNumber(f.shareholders),
      shares: toFiniteNumber(f.shares),
      lender: toStringOrNull(f.lender),
      note: toStringOrNull(f.note),
      isDuplicate: false,
      duplicateOfIndex: null,
      isRevised: false,
      isSuperseded: false,
      supersededById: null,
      supersedesIds: [],
      extraFields,
    };
  });

  if (filings.length === 0) {
    validationIssues.push({
      code: 'EMPTY_FILINGS',
      message: 'Dataset contains zero filings.',
    });
  }

  return {
    ok: true,
    fatalError: null,
    companyName,
    datasetNote,
    filings,
    validationIssues,
  };
}
