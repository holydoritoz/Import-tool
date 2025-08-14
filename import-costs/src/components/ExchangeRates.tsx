import { useState } from 'react';
import { useImportStore } from '../core/store/importStore';
import { ExchangeRate } from '../core/store/importStore';
import { v4 as uuidv4 } from 'uuid';

export function ExchangeRates() {
  const { exchangeRates, addExchangeRate, updateExchangeRate, deleteExchangeRate } = useImportStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    currency: '',
    rate: '',
    date: new Date().toISOString().split('T')[0],
    isActive: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.currency || !formData.rate) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    const rate = parseFloat(formData.rate);
    if (isNaN(rate) || rate <= 0) {
      alert('La tasa debe ser un número válido mayor a 0');
      return;
    }

    if (editingId) {
      updateExchangeRate(editingId, {
        currency: formData.currency.toUpperCase(),
        rate,
        date: formData.date,
        isActive: formData.isActive,
      });
      setEditingId(null);
    } else {
      addExchangeRate({
        currency: formData.currency.toUpperCase(),
        rate,
        date: formData.date,
        isActive: formData.isActive,
      });
    }

    resetForm();
  };

  const handleEdit = (rate: ExchangeRate) => {
    setEditingId(rate.id);
    setFormData({
      currency: rate.currency,
      rate: rate.rate.toString(),
      date: rate.date.split('T')[0],
      isActive: rate.isActive,
    });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta tasa de cambio?')) {
      deleteExchangeRate(id);
    }
  };

  const resetForm = () => {
    setFormData({
      currency: '',
      rate: '',
      date: new Date().toISOString().split('T')[0],
      isActive: true,
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const toggleActive = (id: string, currentStatus: boolean) => {
    updateExchangeRate(id, { isActive: !currentStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Tasas de Cambio</h2>
          <p className="text-gray-600">Gestiona las tasas de cambio para diferentes monedas</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="btn-primary"
        >
          💱 Agregar Tasa
        </button>
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {editingId ? 'Editar Tasa de Cambio' : 'Nueva Tasa de Cambio'}
            </h3>
            <button
              onClick={resetForm}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1">
                  Moneda *
                </label>
                <input
                  id="currency"
                  type="text"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  placeholder="USD, EUR, GBP..."
                  className="input-field"
                  maxLength={3}
                  required
                />
              </div>
              <div>
                <label htmlFor="rate" className="block text-sm font-medium text-gray-700 mb-1">
                  Tasa vs USD *
                </label>
                <input
                  id="rate"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.rate}
                  onChange={(e) => setFormData({ ...formData, rate: e.target.value })}
                  placeholder="1.0"
                  className="input-field"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha
                </label>
                <input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex items-center">
                <input
                  id="isActive"
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Activa
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary"
              >
                {editingId ? 'Actualizar' : 'Agregar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rates Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Moneda
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tasa vs USD
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {exchangeRates.length > 0 ? (
                exchangeRates.map((rate) => (
                  <tr key={rate.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-medium text-gray-900">{rate.currency}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{rate.rate.toFixed(4)}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-500">
                        {new Date(rate.date).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          rate.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {rate.isActive ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleEdit(rate)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => toggleActive(rate.id, rate.isActive)}
                        className={`${
                          rate.isActive
                            ? 'text-yellow-600 hover:text-yellow-900'
                            : 'text-green-600 hover:text-green-900'
                        }`}
                      >
                        {rate.isActive ? 'Desactivar' : 'Activar'}
                      </button>
                      <button
                        onClick={() => handleDelete(rate.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="text-4xl mb-4">💱</div>
                    <p className="text-lg font-medium">No hay tasas de cambio</p>
                    <p className="text-sm">Agrega una tasa para comenzar</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-blue-400 text-lg">ℹ️</span>
          </div>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-blue-800">Información sobre las tasas</h4>
            <p className="text-sm text-blue-700 mt-1">
              Las tasas de cambio se utilizan para convertir los precios de diferentes monedas a USD. 
              Solo las tasas marcadas como "Activas" se utilizan en los cálculos de importación.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
