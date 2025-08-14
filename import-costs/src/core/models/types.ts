export interface ImportRecord {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  exchangeRate: number;
  totalPriceUSD: number;
  category: string;
  supplier: string;
  importDate: string;
  notes?: string;
}

export interface ExchangeRate {
  id: string;
  currency: string;
  rate: number;
  date: string;
  isActive: boolean;
}

export interface ImportRule {
  id: string;
  name: string;
  category: string;
  markupPercentage: number;
  minimumPrice: number;
  isActive: boolean;
}

export interface ImportSummary {
  totalRecords: number;
  totalValueUSD: number;
  averagePriceUSD: number;
  categories: Record<string, number>;
  suppliers: Record<string, number>;
}

export interface FileUploadResult {
  success: boolean;
  records: ImportRecord[];
  errors: string[];
  summary: ImportSummary;
}
