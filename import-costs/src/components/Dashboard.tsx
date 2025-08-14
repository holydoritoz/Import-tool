import { useImportStore } from '../core/store/importStore';

export function Dashboard() {
  const records = useImportStore(state => state.records);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Calculate summary from records
  const totalRecords = records.length;
  const totalValueUSD = records.reduce((sum, record) => sum + record.totalPriceUSD, 0);
  const averagePriceUSD = totalRecords > 0 ? totalValueUSD / totalRecords : 0;
  
  const categories: Record<string, number> = {};
  const suppliers: Record<string, number> = {};
  
  records.forEach(record => {
    categories[record.category] = (categories[record.category] || 0) + 1;
    suppliers[record.supplier] = (suppliers[record.supplier] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Dashboard</h2>
        <p className="text-gray-600">Resumen general de tus importaciones</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-lg">📦</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Registros</p>
              <p className="text-2xl font-semibold text-gray-900">{totalRecords}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-lg">💰</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Valor Total</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalValueUSD)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-lg">📊</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Precio Promedio</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(averagePriceUSD)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories and Suppliers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Categorías</h3>
          {Object.keys(categories).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(categories)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([category, count]) => (
                  <div key={category} className="flex justify-between items-center">
                    <span className="text-gray-700">{category}</span>
                    <span className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded-full">
                      {count}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No hay categorías registradas</p>
          )}
        </div>

        {/* Suppliers */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Proveedores</h3>
          {Object.keys(suppliers).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(suppliers)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([supplier, count]) => (
                  <div key={supplier} className="flex justify-between items-center">
                    <span className="text-gray-700">{supplier}</span>
                    <span className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded-full">
                      {count}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No hay proveedores registrados</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Acciones Rápidas</h3>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary">
            📁 Importar Archivo
          </button>
          <button className="btn-secondary">
            💱 Gestionar Tasas
          </button>
          <button className="btn-secondary">
            ⚙️ Configurar Reglas
          </button>
          <button className="btn-secondary">
            📊 Exportar Reporte
          </button>
        </div>
      </div>
    </div>
  );
}
