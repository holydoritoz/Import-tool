import { useState } from 'react';
import { Importation, ImportExpense, ExpenseConcept, Currency } from '@/core/models/types';
import { v4 as uuidv4 } from 'uuid';

interface ExpensesStepProps {
  importation: Importation;
  concepts: ExpenseConcept[];
  currencies: Currency[];
  onChange: (importation: Importation) => void;
}

export default function ExpensesStep({ importation, concepts, currencies, onChange }: ExpensesStepProps) {
  const [editingExpense, setEditingExpense] = useState<ImportExpense | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddExpense = () => {
    setShowAddForm(true);
  };

  const handleSaveExpense = (expense: ImportExpense) => {
    if (editingExpense) {
      // Actualizar gasto existente
      const updatedExpenses = importation.expenses.map(existingExpense =>
        existingExpense.id === expense.id ? expense : existingExpense
      );
      onChange({ ...importation, expenses: updatedExpenses });
      setEditingExpense(null);
    } else {
      // Agregar nuevo gasto
      const newExpense: ImportExpense = {
        ...expense,
        id: uuidv4(),
      };
      const updatedExpenses = [...importation.expenses, newExpense];
      onChange({ ...importation, expenses: updatedExpenses });
      setShowAddForm(false);
    }
  };

  const handleDeleteExpense = (expenseId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este gasto?')) {
      const updatedExpenses = importation.expenses.filter(expense => expense.id !== expenseId);
      onChange({ ...importation, expenses: updatedExpenses });
    }
  };

  const handleConceptSelect = (concept: ExpenseConcept) => {
    const newExpense: ImportExpense = {
      id: uuidv4(),
      conceptId: concept.id,
      label: concept.name,
      amount: concept.defaultRate || 0,
      currency: 'CLP',
      isPercentage: concept.isPercentage || false,
      appliesOn: concept.appliesOn || [],
    };
    
    const updatedExpenses = [...importation.expenses, newExpense];
    onChange({ ...importation, expenses: updatedExpenses });
  };

  const getConceptTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      tax: 'Impuesto',
      duty: 'Arancel',
      freight: 'Flete',
      insurance: 'Seguro',
      service: 'Servicio',
      other: 'Otro',
    };
    return labels[type] || type;
  };

  const formatCurrency = (amount: number, currencyCode: string) => {
    const currency = currencies.find(c => c.code === currencyCode);
    const symbol = currency?.symbol || currencyCode;
    return `${symbol} ${amount.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Gastos y Conceptos</h2>
        <p className="text-muted-foreground mb-6">
          Agrega los gastos adicionales como aranceles, impuestos, flete y seguro
        </p>
      </div>

      {/* Conceptos predefinidos */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Conceptos Predefinidos</h3>
          <p className="card-description">
            Haz clic en un concepto para agregarlo automáticamente
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {concepts.map((concept) => (
              <button
                key={concept.id}
                onClick={() => handleConceptSelect(concept)}
                className="text-left p-4 border rounded-lg hover:bg-accent hover:border-primary transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{concept.name}</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                    {getConceptTypeLabel(concept.type)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {concept.formula || 'Sin fórmula'}
                </p>
                {concept.defaultRate !== undefined && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Tasa por defecto:</span>
                    <span className="ml-1 font-medium">
                      {concept.isPercentage ? `${concept.defaultRate}%` : formatCurrency(concept.defaultRate, 'CLP')}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de gastos */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Gastos Agregados</h3>
          <p className="card-description">
            Gestiona los gastos de tu importación
          </p>
        </div>
        <div className="card-content">
          {importation.expenses.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-lg font-semibold mb-2">No hay gastos agregados</h3>
              <p className="text-muted-foreground mb-4">
                Agrega gastos desde los conceptos predefinidos o crea uno personalizado
              </p>
              <button onClick={handleAddExpense} className="btn-primary">
                Agregar Gasto Personalizado
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {importation.expenses.map((expense) => (
                <div key={expense.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-medium">{expense.label}</h4>
                        {expense.conceptId && (
                          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-full">
                            Predefinido
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Monto:</span>
                          <div className="font-medium">
                            {expense.isPercentage 
                              ? `${expense.amount}%` 
                              : formatCurrency(expense.amount, expense.currency)
                            }
                          </div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Moneda:</span>
                          <div>{expense.currency}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Tipo:</span>
                          <div>{expense.isPercentage ? 'Porcentaje' : 'Monto fijo'}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Aplica sobre:</span>
                          <div className="text-xs">
                            {expense.appliesOn?.join(', ') || 'No especificado'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => setEditingExpense(expense)}
                        className="btn-outline text-xs px-2 py-1"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(expense.id)}
                        className="btn-destructive text-xs px-2 py-1"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card-footer">
          <button onClick={handleAddExpense} className="btn-primary">
            + Agregar Gasto Personalizado
          </button>
        </div>
      </div>

      {/* Formulario de gasto */}
      {(showAddForm || editingExpense) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingExpense ? 'Editar Gasto' : 'Agregar Gasto Personalizado'}
            </h3>
            
            <ExpenseForm
              expense={editingExpense || {
                id: '',
                label: '',
                amount: 0,
                currency: 'CLP',
                isPercentage: false,
                appliesOn: [],
              }}
              currencies={currencies}
              onSave={handleSaveExpense}
              onCancel={() => {
                setShowAddForm(false);
                setEditingExpense(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

interface ExpenseFormProps {
  expense: ImportExpense;
  currencies: Currency[];
  onSave: (expense: ImportExpense) => void;
  onCancel: () => void;
}

function ExpenseForm({ expense, currencies, onSave, onCancel }: ExpenseFormProps) {
  const [formData, setFormData] = useState(expense);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="label" className="block text-sm font-medium mb-2">
          Etiqueta *
        </label>
        <input
          id="label"
          type="text"
          value={formData.label}
          onChange={(e) => setFormData({ ...formData, label: e.target.value })}
          className="input w-full"
          placeholder="Ej: Arancel Aduanero"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="amount" className="block text-sm font-medium mb-2">
            Monto *
          </label>
          <input
            id="amount"
            type="number"
            min="0"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
            className="input w-full"
            required
          />
        </div>

        <div>
          <label htmlFor="currency" className="block text-sm font-medium mb-2">
            Moneda
          </label>
          <select
            id="currency"
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            className="input w-full"
          >
            {currencies.map(currency => (
              <option key={currency.code} value={currency.code}>
                {currency.code} ({currency.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={formData.isPercentage}
            onChange={(e) => setFormData({ ...formData, isPercentage: e.target.checked })}
            className="rounded border-border"
          />
          <span className="text-sm">Es un porcentaje</span>
        </label>
      </div>

      <div className="flex justify-end space-x-2">
        <button type="button" onClick={onCancel} className="btn-outline">
          Cancelar
        </button>
        <button type="submit" className="btn-primary">
          {expense.id ? 'Actualizar' : 'Agregar'}
        </button>
      </div>
    </form>
  );
}
