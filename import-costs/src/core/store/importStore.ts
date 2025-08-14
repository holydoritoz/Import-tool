import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

// Interfaces moved here to avoid import issues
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

interface ImportState {
  // Data
  records: ImportRecord[];
  exchangeRates: ExchangeRate[];
  rules: ImportRule[];
  
  // UI State
  isLoading: boolean;
  selectedRecords: string[];
  
  // Actions
  addRecord: (record: Omit<ImportRecord, 'id'>) => void;
  updateRecord: (id: string, updates: Partial<ImportRecord>) => void;
  deleteRecord: (id: string) => void;
  deleteSelectedRecords: () => void;
  
  addExchangeRate: (rate: Omit<ExchangeRate, 'id'>) => void;
  updateExchangeRate: (id: string, updates: Partial<ExchangeRate>) => void;
  deleteExchangeRate: (id: string) => void;
  
  addRule: (rule: Omit<ImportRule, 'id'>) => void;
  updateRule: (id: string, updates: Partial<ImportRule>) => void;
  deleteRule: (id: string) => void;
  
  setSelectedRecords: (ids: string[]) => void;
  toggleRecordSelection: (id: string) => void;
  
  // Computed
  getSummary: () => ImportSummary;
  getActiveExchangeRate: (currency: string) => ExchangeRate | undefined;
  getActiveRules: () => ImportRule[];
}

export const useImportStore = create<ImportState>()(
  persist(
    (set, get) => ({
      // Initial state
      records: [],
      exchangeRates: [
        {
          id: uuidv4(),
          currency: 'USD',
          rate: 1,
          date: new Date().toISOString(),
          isActive: true,
        },
        {
          id: uuidv4(),
          currency: 'EUR',
          rate: 1.1,
          date: new Date().toISOString(),
          isActive: true,
        },
        {
          id: uuidv4(),
          currency: 'GBP',
          rate: 1.3,
          date: new Date().toISOString(),
          isActive: true,
        },
      ],
      rules: [
        {
          id: uuidv4(),
          name: 'Default Markup',
          category: 'General',
          markupPercentage: 15,
          minimumPrice: 0,
          isActive: true,
        },
      ],
      isLoading: false,
      selectedRecords: [],
      
      // Actions
      addRecord: (record) => set((state) => ({
        records: [...state.records, { ...record, id: uuidv4() }]
      })),
      
      updateRecord: (id, updates) => set((state) => ({
        records: state.records.map(record =>
          record.id === id ? { ...record, ...updates } : record
        )
      })),
      
      deleteRecord: (id) => set((state) => ({
        records: state.records.filter(record => record.id !== id),
        selectedRecords: state.selectedRecords.filter(recordId => recordId !== id)
      })),
      
      deleteSelectedRecords: () => set((state) => ({
        records: state.records.filter(record => !state.selectedRecords.includes(record.id)),
        selectedRecords: []
      })),
      
      addExchangeRate: (rate) => set((state) => ({
        exchangeRates: [...state.exchangeRates, { ...rate, id: uuidv4() }]
      })),
      
      updateExchangeRate: (id, updates) => set((state) => ({
        exchangeRates: state.exchangeRates.map(rate =>
          rate.id === id ? { ...rate, ...updates } : rate
        )
      })),
      
      deleteExchangeRate: (id) => set((state) => ({
        exchangeRates: state.exchangeRates.filter(rate => rate.id !== id)
      })),
      
      addRule: (rule) => set((state) => ({
        rules: [...state.rules, { ...rule, id: uuidv4() }]
      })),
      
      updateRule: (id, updates) => set((state) => ({
        rules: state.rules.map(rule =>
          rule.id === id ? { ...rule, ...updates } : rule
        )
      })),
      
      deleteRule: (id) => set((state) => ({
        rules: state.rules.filter(rule => rule.id !== id)
      })),
      
      setSelectedRecords: (ids) => set({ selectedRecords: ids }),
      
      toggleRecordSelection: (id) => set((state) => ({
        selectedRecords: state.selectedRecords.includes(id)
          ? state.selectedRecords.filter(recordId => recordId !== id)
          : [...state.selectedRecords, id]
      })),
      
      // Computed - Simplified to avoid loops
      getSummary: () => {
        const state = get();
        const totalRecords = state.records.length;
        const totalValueUSD = state.records.reduce((sum, record) => sum + record.totalPriceUSD, 0);
        const averagePriceUSD = totalRecords > 0 ? totalValueUSD / totalRecords : 0;
        
        const categories: Record<string, number> = {};
        const suppliers: Record<string, number> = {};
        
        state.records.forEach(record => {
          categories[record.category] = (categories[record.category] || 0) + 1;
          suppliers[record.supplier] = (suppliers[record.supplier] || 0) + 1;
        });
        
        return {
          totalRecords,
          totalValueUSD,
          averagePriceUSD,
          categories,
          suppliers,
        };
      },
      
      getActiveExchangeRate: (currency) => {
        const state = get();
        return state.exchangeRates.find(rate => 
          rate.currency === currency && rate.isActive
        );
      },
      
      getActiveRules: () => {
        const state = get();
        return state.rules.filter(rule => rule.isActive);
      },
    }),
    {
      name: 'import-costs-storage',
      partialize: (state) => ({
        records: state.records,
        exchangeRates: state.exchangeRates,
        rules: state.rules,
      }),
    }
  )
);
