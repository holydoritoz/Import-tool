import { useState } from 'react';
import { useImportStore } from '../core/store/importStore';
import { ImportRule } from '../core/store/importStore';

export function ImportRules() {
  const { rules, addRule, updateRule, deleteRule } = useImportStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    markupPercentage: '',
    minimumPrice: '',
    isActive: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.markupPercentage) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    const markupPercentage = parseFloat(formData.markupPercentage);
    const minimumPrice = parseFloat(formData.minimumPrice) || 0;
    
    if (isNaN(markupPercentage) || markupPercentage < 0) {
      alert('El porcentaje de markup debe ser un número válido mayor o igual a 0');
      return;
    }

    if (isNaN(minimumPrice) || minimumPrice < 0) {
      alert('El precio mínimo debe ser un número válido mayor o igual a 0');
      return;
    }

    if (editingId) {
      updateRule(editingId, {
        name: formData.name,
        category: formData.category,
        markupPercentage,
        minimumPrice,
        isActive: formData.isActive,
      });
      setEditingId(null);
    } else {
      addRule({
        name: formData.name,
        category: formData.category,
        markupPercentage,
        minimumPrice,
        isActive: formData.isActive,
      });
    }

    resetForm();
  };

  const handleEdit = (rule: ImportRule) => {
    setEditingId(rule.id);
    setFormData({
      name: rule.name,
      category: rule.category,
      markupPercentage: rule.markupPercentage.toString(),
      minimumPrice: rule.minimumPrice.toString(),
      isActive: rule.isActive,
    });
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta regla?')) {
      deleteRule(id);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      markupPercentage: '',
      minimumPrice: '',
      isActive: true,
    });
    setIsAdding(false);
    setEditingId(null);
  };

  const toggleActive = (id: string, currentStatus: boolean) => {
    updateRule(id, { isActive: !currentStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Reglas de Importación</h2>
          <p className="text-gray-600">Configura reglas para aplicar markup y precios mínimos por categoría</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="btn-primary"
        >
          ⚙️ Agregar Regla
        </button>
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {editingId ? 'Editar Regla' : 'Nueva Regla'}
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
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre de la Regla *
                </label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Regla para electrónicos..."
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Categoría *
                </label>
                <input
                  id="category"
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="Electrónicos, Ropa, etc..."
                  className="input-field"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="markupPercentage" className="block text-sm font-medium text-gray-700 mb-1">
                  Porcentaje de Markup *
                </label>
                <div className="relative">
                  <input
                    id="markupPercentage"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.markupPercentage}
                    onChange={(e) => setFormData({ ...formData, markupPercentage: e.target.value })}
                    placeholder="15.0"
                    className="input-field pr-8"
                    required
                  />
                  <span className="absolute right-3 top-2 text-gray-500">%</span>
                </div>
              </div>
              <div>
                <label htmlFor="minimumPrice" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio Mínimo USD
                </label>
                <div className="relative">
                  <input
                    id="minimumPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.minimumPrice}
                    onChange={(e) => setFormData({ ...formData, minimumPrice: e.target.value })}
                    placeholder="0.00"
                    className="input-field pl-8"
                  />
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                </div>
              </div>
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
                Regla activa
              </label>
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

      {/* Rules Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Markup
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Precio Mínimo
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
              {rules.length > 0 ? (
                rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{rule.name}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {rule.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{rule.markupPercentage}%</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        ${rule.minimumPrice.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          rule.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {rule.isActive ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleEdit(rule)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => toggleActive(rule.id, rule.isActive)}
                        className={`${
                          rule.isActive
                            ? 'text-yellow-600 hover:text-yellow-900'
                            : 'text-green-600 hover:text-green-900'
                        }`}
                      >
                        {rule.isActive ? 'Desactivar' : 'Activar'}
                      </button>
                      <button
                        onClick={() => handleDelete(rule.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="text-4xl mb-4">⚙️</div>
                    <p className="text-lg font-medium">No hay reglas configuradas</p>
                    <p className="text-sm">Agrega una regla para comenzar</p>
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
            <h4 className="text-sm font-medium text-blue-800">Información sobre las reglas</h4>
            <p className="text-sm text-blue-700 mt-1">
              Las reglas de importación se aplican automáticamente según la categoría del producto. 
              El markup se calcula sobre el precio base y se puede establecer un precio mínimo por categoría.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
