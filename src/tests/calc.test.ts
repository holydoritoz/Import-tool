import { describe, it, expect } from 'vitest';
import { calculateImportation } from '@/core/calc/importation';
import { Importation, Currency, ExpenseConcept } from '@/core/models/types';

describe('Calculation Engine', () => {
  const baseCurrency: Currency = {
    code: 'CLP',
    symbol: '$',
    rateToBase: 1.0,
  };

  const usdCurrency: Currency = {
    code: 'USD',
    symbol: 'US$',
    rateToBase: 1000, // 1 USD = 1000 CLP
  };

  const concepts: ExpenseConcept[] = [
    {
      id: '1',
      name: 'Arancel',
      type: 'duty',
      isPercentage: true,
      appliesOn: ['cif'],
      defaultRate: 6.0,
    },
    {
      id: '2',
      name: 'IVA',
      type: 'tax',
      isPercentage: true,
      appliesOn: ['subtotal+freight+insurance', 'duty'],
      defaultRate: 19.0,
    },
  ];

  const rateTable = {
    CLP: 1.0,
    USD: 1000,
  };

  it('should calculate basic importation without expenses', () => {
    const importation: Importation = {
      id: '1',
      name: 'Test Import',
      createdAt: new Date(),
      currencyBase: 'CLP',
      items: [
        {
          id: '1',
          description: 'Test Item',
          quantity: 2,
          unitPrice: 100,
          currency: 'USD',
          notes: '',
        },
      ],
      expenses: [],
    };

    const result = calculateImportation(importation, rateTable, concepts);

    expect(result.subtotalBase).toBe(200000); // 2 * 100 * 1000
    expect(result.freightBase).toBe(0);
    expect(result.insuranceBase).toBe(0);
    expect(result.cifBase).toBe(200000);
    expect(result.dutyBase).toBe(0);
    expect(result.taxesBase).toBe(0);
    expect(result.otherExpensesBase).toBe(0);
    expect(result.grandTotalBase).toBe(200000);
  });

  it('should calculate importation with percentage expenses', () => {
    const importation: Importation = {
      id: '1',
      name: 'Test Import',
      createdAt: new Date(),
      currencyBase: 'CLP',
      items: [
        {
          id: '1',
          description: 'Test Item',
          quantity: 1,
          unitPrice: 1000,
          currency: 'USD',
          notes: '',
        },
      ],
      expenses: [
        {
          id: '1',
          conceptId: '1',
          label: 'Arancel',
          amount: 6.0,
          currency: 'CLP',
          isPercentage: true,
          appliesOn: ['cif'],
        },
        {
          id: '2',
          conceptId: '2',
          label: 'IVA',
          amount: 19.0,
          currency: 'CLP',
          isPercentage: true,
          appliesOn: ['subtotal+freight+insurance', 'duty'],
        },
      ],
    };

    const result = calculateImportation(importation, rateTable, concepts);

    expect(result.subtotalBase).toBe(1000000); // 1 * 1000 * 1000
    expect(result.cifBase).toBe(1000000);
    expect(result.dutyBase).toBe(60000); // 6% de 1000000
    expect(result.taxesBase).toBe(201400); // 19% de (1000000 + 60000)
    expect(result.grandTotalBase).toBe(1261400);
  });

  it('should calculate importation with fixed expenses', () => {
    const importation: Importation = {
      id: '1',
      name: 'Test Import',
      createdAt: new Date(),
      currencyBase: 'CLP',
      items: [
        {
          id: '1',
          description: 'Test Item',
          quantity: 1,
          unitPrice: 100,
          currency: 'USD',
          notes: '',
        },
      ],
      expenses: [
        {
          id: '1',
          label: 'Flete',
          amount: 50000,
          currency: 'CLP',
          isPercentage: false,
          appliesOn: [],
        },
      ],
    };

    const result = calculateImportation(importation, rateTable, concepts);

    expect(result.subtotalBase).toBe(100000); // 1 * 100 * 1000
    expect(result.freightBase).toBe(50000);
    expect(result.cifBase).toBe(150000); // 100000 + 50000
    expect(result.grandTotalBase).toBe(150000);
  });

  it('should handle mixed currency expenses correctly', () => {
    const importation: Importation = {
      id: '1',
      name: 'Test Import',
      createdAt: new Date(),
      currencyBase: 'CLP',
      items: [
        {
          id: '1',
          description: 'Test Item',
          quantity: 1,
          unitPrice: 100,
          currency: 'USD',
          notes: '',
        },
      ],
      expenses: [
        {
          id: '1',
          label: 'Flete USD',
          amount: 50,
          currency: 'USD',
          isPercentage: false,
          appliesOn: [],
        },
        {
          id: '2',
          label: 'Seguro CLP',
          amount: 10000,
          currency: 'CLP',
          isPercentage: false,
          appliesOn: [],
        },
      ],
    };

    const result = calculateImportation(importation, rateTable, concepts);

    expect(result.subtotalBase).toBe(100000); // 1 * 100 * 1000
    expect(result.freightBase).toBe(50000); // 50 * 1000
    expect(result.insuranceBase).toBe(10000);
    expect(result.cifBase).toBe(160000); // 100000 + 50000 + 10000
    expect(result.grandTotalBase).toBe(160000);
  });
});
