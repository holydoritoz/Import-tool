import { Currency, ExpenseConcept, Importation, ImportItem, ImportExpense } from '../models/types';
import { v4 as uuidv4 } from 'uuid';

export const seedCurrencies: Currency[] = [
  {
    code: 'CLP',
    symbol: '$',
    rateToBase: 1.0,
  },
  {
    code: 'USD',
    symbol: 'US$',
    rateToBase: 0.001, // 1 USD = 1000 CLP (ejemplo)
  },
  {
    code: 'EUR',
    symbol: '€',
    rateToBase: 0.0009, // 1 EUR = 1100 CLP (ejemplo)
  },
];

export const seedConcepts: ExpenseConcept[] = [
  {
    id: uuidv4(),
    name: 'Arancel Aduanero',
    type: 'duty',
    isPercentage: true,
    appliesOn: ['cif'],
    defaultRate: 6.0,
    formula: '6% sobre CIF',
  },
  {
    id: uuidv4(),
    name: 'IVA',
    type: 'tax',
    isPercentage: true,
    appliesOn: ['subtotal+freight+insurance', 'duty'],
    defaultRate: 19.0,
    formula: '19% sobre (CIF + Arancel)',
  },
  {
    id: uuidv4(),
    name: 'Flete Marítimo',
    type: 'freight',
    isPercentage: false,
    appliesOn: ['subtotal'],
    formula: 'Monto fijo por contenedor',
  },
  {
    id: uuidv4(),
    name: 'Seguro Carga',
    type: 'insurance',
    isPercentage: true,
    appliesOn: ['subtotal'],
    defaultRate: 0.5,
    formula: '0.5% sobre subtotal',
  },
  {
    id: uuidv4(),
    name: 'Tasa Aduana',
    type: 'service',
    isPercentage: false,
    appliesOn: ['subtotal'],
    formula: 'Monto fijo por declaración',
  },
  {
    id: uuidv4(),
    name: 'Almacenaje',
    type: 'other',
    isPercentage: false,
    appliesOn: ['subtotal'],
    formula: 'Monto fijo por día',
  },
];

export const seedImportation: Importation = {
  id: uuidv4(),
  name: 'Importación de Ejemplo - Electrónicos',
  createdAt: new Date(),
  currencyBase: 'CLP',
  items: [
    {
      id: uuidv4(),
      description: 'Smartphone Samsung Galaxy S23',
      quantity: 50,
      unitPrice: 800,
      currency: 'USD',
      notes: 'Modelo 128GB, color negro',
    },
    {
      id: uuidv4(),
      description: 'Tablet iPad Air 5ta Gen',
      quantity: 25,
      unitPrice: 600,
      currency: 'USD',
      notes: 'Modelo 64GB, WiFi',
    },
  ],
  expenses: [
    {
      id: uuidv4(),
      conceptId: seedConcepts[0].id, // Arancel
      label: 'Arancel Aduanero',
      amount: 6.0,
      currency: 'CLP',
      isPercentage: true,
      appliesOn: ['cif'],
    },
    {
      id: uuidv4(),
      conceptId: seedConcepts[1].id, // IVA
      label: 'IVA',
      amount: 19.0,
      currency: 'CLP',
      isPercentage: true,
      appliesOn: ['subtotal+freight+insurance', 'duty'],
    },
    {
      id: uuidv4(),
      conceptId: seedConcepts[2].id, // Flete
      label: 'Flete Marítimo',
      amount: 2500,
      currency: 'USD',
      isPercentage: false,
      appliesOn: ['subtotal'],
    },
    {
      id: uuidv4(),
      conceptId: seedConcepts[3].id, // Seguro
      label: 'Seguro Carga',
      amount: 0.5,
      currency: 'CLP',
      isPercentage: true,
      appliesOn: ['subtotal'],
    },
    {
      id: uuidv4(),
      conceptId: seedConcepts[4].id, // Tasa Aduana
      label: 'Tasa Aduana',
      amount: 15000,
      currency: 'CLP',
      isPercentage: false,
      appliesOn: ['subtotal'],
    },
  ],
  meta: {
    incoterm: 'CIF',
    supplier: 'TechCorp International',
    reference: 'PO-2024-001',
  },
};

export async function initializeSeeds() {
  // Esta función se puede llamar al iniciar la app para poblar datos iniciales
  // Se implementará en el store o en un hook de inicialización
  return {
    currencies: seedCurrencies,
    concepts: seedConcepts,
    importation: seedImportation,
  };
}
