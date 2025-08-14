import { 
  Importation, 
  CalculationResult, 
  CalculationLineItem, 
  RateTable, 
  ExpenseConcept,
  ImportExpense 
} from '../models/types';

/**
 * Calcula todos los costos de una importación
 * @param importation - La importación a calcular
 * @param rateTable - Tabla de tipos de cambio
 * @param concepts - Catálogo de conceptos de gasto
 * @returns Resultado del cálculo con breakdown detallado
 */
export function calculateImportation(
  importation: Importation,
  rateTable: RateTable,
  concepts: ExpenseConcept[]
): CalculationResult {
  const breakdown: CalculationLineItem[] = [];
  
  // 1. Calcular subtotal en moneda base
  const subtotalBase = importation.items.reduce((total, item) => {
    const rate = rateTable[item.currency] || 1;
    return total + (item.quantity * item.unitPrice * rate);
  }, 0);
  
  breakdown.push({
    concept: 'Subtotal',
    base: 'items',
    amount: subtotalBase,
    amountBase: subtotalBase,
    description: 'Suma de todos los ítems'
  });

  // 2. Separar gastos por tipo
  const freightExpenses = importation.expenses.filter(exp => 
    exp.conceptId && concepts.find(c => c.id === exp.conceptId)?.type === 'freight'
  );
  const insuranceExpenses = importation.expenses.filter(exp => 
    exp.conceptId && concepts.find(c => c.id === exp.conceptId)?.type === 'insurance'
  );
  const dutyExpenses = importation.expenses.filter(exp => 
    exp.conceptId && concepts.find(c => c.id === exp.conceptId)?.type === 'duty'
  );
  const taxExpenses = importation.expenses.filter(exp => 
    exp.conceptId && concepts.find(c => c.id === exp.conceptId)?.type === 'tax'
  );
  const otherExpenses = importation.expenses.filter(exp => 
    !exp.conceptId || !concepts.find(c => c.id === exp.conceptId)
  );

  // 3. Calcular flete en moneda base
  const freightBase = calculateExpensesInBase(freightExpenses, rateTable);
  if (freightBase > 0) {
    breakdown.push({
      concept: 'Flete',
      base: 'freight',
      amount: freightBase,
      amountBase: freightBase,
      description: 'Costos de transporte'
    });
  }

  // 4. Calcular seguro en moneda base
  const insuranceBase = calculateExpensesInBase(insuranceExpenses, rateTable);
  if (insuranceBase > 0) {
    breakdown.push({
      concept: 'Seguro',
      base: 'insurance',
      amount: insuranceBase,
      amountBase: insuranceBase,
      description: 'Costos de seguro'
    });
  }

  // 5. Calcular CIF (subtotal + flete + seguro)
  const cifBase = subtotalBase + freightBase + insuranceBase;
  if (freightBase > 0 || insuranceBase > 0) {
    breakdown.push({
      concept: 'CIF',
      base: 'cif',
      amount: cifBase,
      amountBase: cifBase,
      description: 'Subtotal + Flete + Seguro'
    });
  }

  // 6. Calcular aranceles (sobre base seleccionada)
  const dutyBase = calculatePercentageExpenses(dutyExpenses, rateTable, cifBase, 'CIF', breakdown);

  // 7. Calcular impuestos (sobre base seleccionada)
  const taxesBase = calculatePercentageExpenses(taxExpenses, rateTable, cifBase + dutyBase, 'CIF + Arancel', breakdown);

  // 8. Calcular otros gastos
  const otherExpensesBase = calculateExpensesInBase(otherExpenses, rateTable);
  if (otherExpensesBase > 0) {
    breakdown.push({
      concept: 'Otros Gastos',
      base: 'other',
      amount: otherExpensesBase,
      amountBase: otherExpensesBase,
      description: 'Gastos adicionales'
    });
  }

  // 9. Calcular total general
  const grandTotalBase = cifBase + dutyBase + taxesBase + otherExpensesBase;

  return {
    subtotalBase,
    freightBase,
    insuranceBase,
    cifBase,
    dutyBase,
    taxesBase,
    otherExpensesBase,
    grandTotalBase,
    breakdown
  };
}

/**
 * Calcula gastos en moneda base
 */
function calculateExpensesInBase(
  expenses: ImportExpense[], 
  rateTable: RateTable
): number {
  return expenses.reduce((total, expense) => {
    const rate = rateTable[expense.currency] || 1;
    return total + (expense.amount * rate);
  }, 0);
}

/**
 * Calcula gastos porcentuales sobre una base
 */
function calculatePercentageExpenses(
  expenses: ImportExpense[],
  rateTable: RateTable,
  baseAmount: number,
  baseDescription: string,
  breakdown: CalculationLineItem[]
): number {
  let total = 0;
  
  expenses.forEach(expense => {
    if (expense.isPercentage) {
      const rate = rateTable[expense.currency] || 1;
      const amount = (expense.amount / 100) * baseAmount;
      const amountBase = amount * rate;
      total += amountBase;
      
      breakdown.push({
        concept: expense.label,
        base: baseDescription,
        percentage: expense.amount,
        amount: amount,
        amountBase: amountBase,
        description: `${expense.amount}% sobre ${baseDescription}`
      });
    } else {
      const rate = rateTable[expense.currency] || 1;
      const amountBase = expense.amount * rate;
      total += amountBase;
      
      breakdown.push({
        concept: expense.label,
        base: 'fixed',
        amount: expense.amount,
        amountBase: amountBase,
        description: 'Monto fijo'
      });
    }
  });
  
  return total;
}

/**
 * Convierte un monto de una moneda a la moneda base
 */
export function convertToBase(
  amount: number,
  fromCurrency: string,
  rateTable: RateTable
): number {
  const rate = rateTable[fromCurrency];
  if (!rate) {
    throw new Error(`Tipo de cambio no encontrado para ${fromCurrency}`);
  }
  return amount * rate;
}

/**
 * Convierte un monto de la moneda base a otra moneda
 */
export function convertFromBase(
  amount: number,
  toCurrency: string,
  rateTable: RateTable
): number {
  const rate = rateTable[toCurrency];
  if (!rate) {
    throw new Error(`Tipo de cambio no encontrado para ${toCurrency}`);
  }
  return amount / rate;
}
