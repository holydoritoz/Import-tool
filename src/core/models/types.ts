export interface Currency {
  code: string;
  symbol: string;
  rateToBase: number;
}

export interface ExpenseConcept {
  id: string;
  name: string;
  type: 'tax' | 'duty' | 'freight' | 'insurance' | 'service' | 'other';
  formula?: string;
  isPercentage?: boolean;
  appliesOn?: ('subtotal' | 'cif' | 'duty' | 'subtotal+freight+insurance')[];
  defaultRate?: number;
}

export interface RateTable {
  [currencyCode: string]: number;
}

export interface ImportItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  notes?: string;
}

export interface ImportExpense {
  id: string;
  conceptId?: string;
  label: string;
  amount: number;
  currency: string;
  isPercentage?: boolean;
  appliesOn?: string[];
}

export interface Importation {
  id: string;
  name: string;
  createdAt: Date;
  currencyBase: string;
  items: ImportItem[];
  expenses: ImportExpense[];
  meta?: {
    incoterm?: 'FOB' | 'CIF' | 'EXW' | string;
    supplier?: string;
    reference?: string;
  };
}

export interface CalculationResult {
  subtotalBase: number;
  freightBase: number;
  insuranceBase: number;
  cifBase: number;
  dutyBase: number;
  taxesBase: number;
  otherExpensesBase: number;
  grandTotalBase: number;
  breakdown: CalculationLineItem[];
}

export interface CalculationLineItem {
  concept: string;
  base: string;
  percentage?: number;
  amount: number;
  amountBase: number;
  description: string;
}

export interface AppSettings {
  baseCurrency: string;
  defaultIncoterm: string;
  autoSaveDelay: number;
}
