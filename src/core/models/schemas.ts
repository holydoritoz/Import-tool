import { z } from 'zod';

export const currencySchema = z.object({
  code: z.string().min(1, 'Código de moneda es requerido'),
  symbol: z.string().min(1, 'Símbolo es requerido'),
  rateToBase: z.number().positive('Tipo de cambio debe ser positivo'),
});

export const expenseConceptSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  name: z.string().min(1, 'Nombre es requerido'),
  type: z.enum(['tax', 'duty', 'freight', 'insurance', 'service', 'other']),
  formula: z.string().optional(),
  isPercentage: z.boolean().optional(),
  appliesOn: z.array(z.enum(['subtotal', 'cif', 'duty', 'subtotal+freight+insurance'])).optional(),
  defaultRate: z.number().optional(),
});

export const rateTableSchema = z.record(z.string(), z.number());

export const importItemSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  description: z.string().min(1, 'Descripción es requerida'),
  quantity: z.number().positive('Cantidad debe ser positiva'),
  unitPrice: z.number().nonnegative('Precio unitario no puede ser negativo'),
  currency: z.string().min(1, 'Moneda es requerida'),
  notes: z.string().optional(),
});

export const importExpenseSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  conceptId: z.string().optional(),
  label: z.string().min(1, 'Etiqueta es requerida'),
  amount: z.number().nonnegative('Monto no puede ser negativo'),
  currency: z.string().min(1, 'Moneda es requerida'),
  isPercentage: z.boolean().optional(),
  appliesOn: z.array(z.string()).optional(),
});

export const importationSchema = z.object({
  id: z.string().min(1, 'ID es requerido'),
  name: z.string().min(1, 'Nombre es requerido'),
  createdAt: z.date(),
  currencyBase: z.string().min(1, 'Moneda base es requerida'),
  items: z.array(importItemSchema).min(1, 'Debe tener al menos un ítem'),
  expenses: z.array(importExpenseSchema),
  meta: z.object({
    incoterm: z.string().optional(),
    supplier: z.string().optional(),
    reference: z.string().optional(),
  }).optional(),
});

export const appSettingsSchema = z.object({
  baseCurrency: z.string().min(1, 'Moneda base es requerida'),
  defaultIncoterm: z.string().optional(),
  autoSaveDelay: z.number().positive('Delay de autoguardado debe ser positivo'),
});

export type CurrencyInput = z.input<typeof currencySchema>;
export type CurrencyOutput = z.output<typeof currencySchema>;
export type ExpenseConceptInput = z.input<typeof expenseConceptSchema>;
export type ExpenseConceptOutput = z.output<typeof expenseConceptSchema>;
export type ImportItemInput = z.input<typeof importItemSchema>;
export type ImportItemOutput = z.output<typeof importItemSchema>;
export type ImportExpenseInput = z.input<typeof importExpenseSchema>;
export type ImportExpenseOutput = z.output<typeof importExpenseSchema>;
export type ImportationInput = z.input<typeof importationSchema>;
export type ImportationOutput = z.output<typeof importationSchema>;
export type AppSettingsInput = z.input<typeof appSettingsSchema>;
export type AppSettingsOutput = z.output<typeof appSettingsSchema>;
