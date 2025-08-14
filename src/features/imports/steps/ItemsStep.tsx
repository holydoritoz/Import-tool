import { useState } from 'react';
import { Importation, ImportItem, Currency } from '@/core/models/types';
import { v4 as uuidv4 } from 'uuid';

interface ItemsStepProps {
  importation: Importation;
  currencies: Currency[];
  onChange: (importation: Importation) => void;
}

export default function ItemsStep({ importation, currencies, onChange }: ItemsStepProps) {
  const [editingItem, setEditingItem] = useState<ImportItem | null>(null);

  const handleAddItem = () => {
    const newItem: ImportItem = {
      id: uuidv4(),
      description: '',
      quantity: 1,
      unitPrice: 0,
      currency: currencies[0]?.code || 'CLP',
      notes: '',
    };

    const updatedItems = [...importation.items, newItem];
    onChange({ ...importation, items: updatedItems });
    setEditingItem(newItem);
  };

  const handleUpdateItem = (itemId: string, field: keyof ImportItem, value: any) => {
    const updatedItems = importation.items.map(item =>
      item.id === itemId ? { ...item, [field]: value } : item
    );
    onChange({ ...importation, items: updatedItems });
  };

  const handleDeleteItem = (itemId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este ítem?')) {
      const updatedItems = importation.items.filter(item => item.id !== itemId);
      onChange({ ...importation, items: updatedItems });
    }
  };

  const handleSaveItem = (item: ImportItem) => {
    const updatedItems = importation.items.map(existingItem =>
      existingItem.id === item.id ? item : existingItem
    );
    onChange({ ...importation, items: updatedItems });
    setEditingItem(null);
  };

  const calculateSubtotal = () => {
    return importation.items.reduce((total, item) => {
      const currency = currencies.find(c => c.code === item.currency);
      const rate = currency?.rateToBase || 1;
      return total + (item.quantity * item.unitPrice * rate);
    }, 0);
  };

  const formatCurrency = (amount: number, currencyCode: string) => {
    const currency = currencies.find(c => c.code === currencyCode);
    const symbol = currency?.symbol || currencyCode;
    return `${symbol} ${amount.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Ítems de Importación</h2>
        <p className="text-muted-foreground mb-6">
          Agrega los productos que vas a importar con sus cantidades y precios
        </p>
      </div>

      {/* Tabla de ítems */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="border border-border px-4 py-2 text-left">Descripción</th>
              <th className="border border-border px-4 py-2 text-left">Cantidad</th>
              <th className="border border-border px-4 py-2 text-left">Precio Unit.</th>
              <th className="border border-border px-4 py-2 text-left">Moneda</th>
              <th className="border border-border px-4 py-2 text-left">Total</th>
              <th className="border border-border px-4 py-2 text-left">Notas</th>
              <th className="border border-border px-4 py-2 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {importation.items.map((item) => (
              <tr key={item.id} className="border-b border-border">
                <td className="border border-border px-4 py-2">
                  {editingItem?.id === item.id ? (
                    <input
                      type="text"
                      value={editingItem.description}
                      onChange={(e) => setEditingItem({
                        ...editingItem,
                        description: e.target.value
                      })}
                      className="input w-full"
                      placeholder="Descripción del producto"
                    />
                  ) : (
                    item.description || <span className="text-muted-foreground">Sin descripción</span>
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  {editingItem?.id === item.id ? (
                    <input
                      type="number"
                      min="1"
                      value={editingItem.quantity}
                      onChange={(e) => setEditingItem({
                        ...editingItem,
                        quantity: parseInt(e.target.value) || 1
                      })}
                      className="input w-full"
                    />
                  ) : (
                    item.quantity
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  {editingItem?.id === item.id ? (
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingItem.unitPrice}
                      onChange={(e) => setEditingItem({
                        ...editingItem,
                        unitPrice: parseFloat(e.target.value) || 0
                      })}
                      className="input w-full"
                    />
                  ) : (
                    formatCurrency(item.unitPrice, item.currency)
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  {editingItem?.id === item.id ? (
                    <select
                      value={editingItem.currency}
                      onChange={(e) => setEditingItem({
                        ...editingItem,
                        currency: e.target.value
                      })}
                      className="input w-full"
                    >
                      {currencies.map(currency => (
                        <option key={currency.code} value={currency.code}>
                          {currency.code} ({currency.symbol})
                        </option>
                      ))}
                    </select>
                  ) : (
                    item.currency
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  {formatCurrency(item.quantity * item.unitPrice, item.currency)}
                </td>
                <td className="border border-border px-4 py-2">
                  {editingItem?.id === item.id ? (
                    <input
                      type="text"
                      value={editingItem.notes || ''}
                      onChange={(e) => setEditingItem({
                        ...editingItem,
                        notes: e.target.value
                      })}
                      className="input w-full"
                      placeholder="Notas adicionales"
                    />
                  ) : (
                    item.notes || <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  {editingItem?.id === item.id ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSaveItem(editingItem)}
                        className="btn-primary text-xs px-2 py-1"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => setEditingItem(null)}
                        className="btn-outline text-xs px-2 py-1"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setEditingItem(item)}
                        className="btn-outline text-xs px-2 py-1"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="btn-destructive text-xs px-2 py-1"
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Botón agregar ítem */}
      <div className="text-center">
        <button onClick={handleAddItem} className="btn-primary">
          + Agregar Ítem
        </button>
      </div>

      {/* Resumen */}
      {importation.items.length > 0 && (
        <div className="card">
          <div className="card-content">
            <h3 className="text-lg font-semibold mb-4">Resumen de Ítems</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="text-sm text-muted-foreground">Total de ítems:</span>
                <div className="text-lg font-semibold">{importation.items.length}</div>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Subtotal (CLP):</span>
                <div className="text-lg font-semibold">
                  CLP {calculateSubtotal().toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Estado vacío */}
      {importation.items.length === 0 && (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">📦</div>
          <h3 className="text-lg font-semibold mb-2">No hay ítems agregados</h3>
          <p className="text-muted-foreground mb-4">
            Agrega al menos un ítem para continuar con el cálculo
          </p>
          <button onClick={handleAddItem} className="btn-primary">
            Agregar Primer Ítem
          </button>
        </div>
      )}
    </div>
  );
}
