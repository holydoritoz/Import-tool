import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Importation, Currency, ExpenseConcept, RateTable, AppSettings } from '../models/types';
import { ImportationRepository } from '../services/importationRepository';
import { CurrencyRepository } from '../services/currencyRepository';
import { ConceptRepository } from '../services/conceptRepository';

interface AppState {
  // Data
  importations: Importation[];
  currencies: Currency[];
  concepts: ExpenseConcept[];
  rateTable: RateTable;
  
  // UI State
  currentImportationId: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Settings
  settings: AppSettings;
  
  // Actions
  setImportations: (importations: Importation[]) => void;
  setCurrencies: (currencies: Currency[]) => void;
  setConcepts: (concepts: ExpenseConcept[]) => void;
  setRateTable: (rateTable: RateTable) => void;
  setCurrentImportation: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  
  // CRUD Operations
  addImportation: (importation: Importation) => Promise<void>;
  updateImportation: (importation: Importation) => Promise<void>;
  deleteImportation: (id: string) => Promise<void>;
  addCurrency: (currency: Currency) => Promise<void>;
  updateCurrency: (currency: Currency) => Promise<void>;
  deleteCurrency: (code: string) => Promise<void>;
  addConcept: (concept: ExpenseConcept) => Promise<void>;
  updateConcept: (concept: ExpenseConcept) => Promise<void>;
  deleteConcept: (id: string) => Promise<void>;
  
  // Utilities
  getCurrentImportation: () => Importation | null;
  getCurrencyByCode: (code: string) => Currency | null;
  getConceptById: (id: string) => ExpenseConcept | null;
}

const defaultSettings: AppSettings = {
  baseCurrency: 'CLP',
  defaultIncoterm: 'FOB',
  autoSaveDelay: 800,
};

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        importations: [],
        currencies: [],
        concepts: [],
        rateTable: {},
        currentImportationId: null,
        isLoading: false,
        error: null,
        settings: defaultSettings,
        
        // Setters
        setImportations: (importations) => set({ importations }),
        setCurrencies: (currencies) => set({ currencies }),
        setConcepts: (concepts) => set({ concepts }),
        setRateTable: (rateTable) => set({ rateTable }),
        setCurrentImportation: (id) => set({ currentImportationId: id }),
        setLoading: (loading) => set({ isLoading: loading }),
        setError: (error) => set({ error }),
        updateSettings: (newSettings) => 
          set((state) => ({ 
            settings: { ...state.settings, ...newSettings } 
          })),
        
        // CRUD Operations
        addImportation: async (importation) => {
          const repo = new ImportationRepository();
          await repo.upsert(importation);
          set((state) => ({
            importations: [...state.importations, importation]
          }));
        },
        
        updateImportation: async (importation) => {
          const repo = new ImportationRepository();
          await repo.upsert(importation);
          set((state) => ({
            importations: state.importations.map(imp => 
              imp.id === importation.id ? importation : imp
            )
          }));
        },
        
        deleteImportation: async (id) => {
          const repo = new ImportationRepository();
          await repo.remove(id);
          set((state) => ({
            importations: state.importations.filter(imp => imp.id !== id),
            currentImportationId: state.currentImportationId === id ? null : state.currentImportationId
          }));
        },
        
        addCurrency: async (currency) => {
          const repo = new CurrencyRepository();
          await repo.upsert(currency);
          set((state) => ({
            currencies: [...state.currencies, currency],
            rateTable: { ...state.rateTable, [currency.code]: currency.rateToBase }
          }));
        },
        
        updateCurrency: async (currency) => {
          const repo = new CurrencyRepository();
          await repo.upsert(currency);
          set((state) => ({
            currencies: state.currencies.map(curr => 
              curr.code === currency.code ? currency : curr
            ),
            rateTable: { ...state.rateTable, [currency.code]: currency.rateToBase }
          }));
        },
        
        deleteCurrency: async (code) => {
          const repo = new CurrencyRepository();
          await repo.remove(code);
          set((state) => {
            const newRateTable = { ...state.rateTable };
            delete newRateTable[code];
            return {
              currencies: state.currencies.filter(curr => curr.code !== code),
              rateTable: newRateTable
            };
          });
        },
        
        addConcept: async (concept) => {
          const repo = new ConceptRepository();
          await repo.upsert(concept);
          set((state) => ({
            concepts: [...state.concepts, concept]
          }));
        },
        
        updateConcept: async (concept) => {
          const repo = new ConceptRepository();
          await repo.upsert(concept);
          set((state) => ({
            concepts: state.concepts.map(conc => 
              conc.id === concept.id ? concept : conc
            )
          }));
        },
        
        deleteConcept: async (id) => {
          const repo = new ConceptRepository();
          await repo.remove(id);
          set((state) => ({
            concepts: state.concepts.filter(conc => conc.id !== id)
          }));
        },
        
        // Utilities
        getCurrentImportation: () => {
          const state = get();
          if (!state.currentImportationId) return null;
          return state.importations.find(imp => imp.id === state.currentImportationId) || null;
        },
        
        getCurrencyByCode: (code) => {
          const state = get();
          return state.currencies.find(curr => curr.code === code) || null;
        },
        
        getConceptById: (id) => {
          const state = get();
          return state.concepts.find(conc => conc.id === id) || null;
        },
      }),
      {
        name: 'import-costs-store',
        partialize: (state) => ({
          currencies: state.currencies,
          concepts: state.concepts,
          settings: state.settings,
        }),
      }
    )
  )
);
