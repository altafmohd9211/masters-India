export type ReconCategory =
  | 'ai_fuzzy'
  | 'value_mismatch'
  | 'missing_2b'
  | 'exact_match';

export type MatchStatus =
  | 'ai_fuzzy'
  | 'value_mismatch'
  | 'missing_2b'
  | 'exact_match'
  | 'matched';

export type FilterTab = 'all' | 'ai_fuzzy' | 'value_mismatch' | 'missing_2b' | 'exact_match';

export type FilingPeriodId = 'nov-2026' | 'oct-2026' | 'sep-2026';

export type ReminderChannel = 'email' | 'whatsapp';

export interface TaxBreakup {
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
}

export interface InvoiceSide {
  invoiceNo: string;
  invoiceDate: string;
  taxableValue: number;
  taxAmount: number;
  taxRate: string;
  placeOfSupply: string;
  breakup: TaxBreakup;
  filingStatus?: string;
}

export interface InvoiceRecord {
  id: string;
  vendorName: string;
  vendorContact: string;
  vendorEmail: string;
  gstin: string;
  hsnSac: string;
  category: ReconCategory;
  status: MatchStatus;
  originalStatus: Exclude<MatchStatus, 'matched'>;
  confidence: number;
  mismatchType: string;
  mismatchSummary: string;
  aiReasoning: string;
  recommendedAction: string;
  complianceNote?: string;
  pr: InvoiceSide;
  gstr2b: InvoiceSide | null;
  differingFields: Array<'invoiceNo' | 'invoiceDate' | 'taxableValue' | 'taxAmount' | 'breakup'>;
  /** Exact rupee contribution to Total ITC KPI so KPI totals stay consistent with the register */
  kpiItcAmount: number;
  approvedAt?: string;
}

export interface FilingPeriodConfig {
  id: FilingPeriodId;
  label: string;
  returnPeriodCode: string;
  gstr2bGeneratedOn: string;
  dueDateGstr3b: string;
  companyName: string;
  companyGstin: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}
