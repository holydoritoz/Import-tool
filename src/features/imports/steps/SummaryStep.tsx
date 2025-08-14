import { Importation, CalculationResult } from '@/core/models/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface SummaryStepProps {
  importation: Importation;
  calculationResult: CalculationResult | null;
  onExport: () => void;
}

export default function SummaryStep({ importation, calculationResult, onExport }: SummaryStepProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleExportCSV = () => {
    if (!calculationResult) return;

    const csvContent = [
      'Concepto,Base,Porcentaje,Monto,Monto Base,Descripción',
      ...calculationResult.breakdown.map(item => 
        `${item.concept},"${item.base}",${item.percentage || ''},${item.amount},${item.amountBase},"${item.description}"`
      ),
      '',
      'Resumen Total',
      `Subtotal,${formatCurrency(calculationResult.subtotalBase)}`,
      `Flete,${formatCurrency(calculationResult.freightBase)}`,
      `Seguro,${formatCurrency(calculationResult.insuranceBase)}`,
      `CIF,${formatCurrency(calculationResult.cifBase)}`,
      `Arancel,${formatCurrency(calculationResult.dutyBase)}`,
      `Impuestos,${formatCurrency(calculationResult.taxesBase)}`,
      `Otros Gastos,${formatCurrency(calculationResult.otherExpensesBase)}`,
      `Total General,${formatCurrency(calculationResult.grandTotalBase)}`,
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `importacion-${importation.name}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  const handleExportJSON = () => {
    const exportData = {
      importation,
      calculation: calculationResult,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `importacion-${importation.name}-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
  };

  if (!calculationResult) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📊</div>
        <h3 className="text-lg font-semibold mb-2">No hay datos para calcular</h3>
        <p className="text-muted-foreground">
          Asegúrate de haber agregado ítems y configurado los tipos de cambio
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Resumen y Exportación</h2>
        <p className="text-muted-foreground mb-6">
          Revisa el desglose completo de costos y exporta los resultados
        </p>
      </div>

      {/* Información de la importación */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Información de la Importación</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Datos Generales</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nombre:</span>
                  <span className="font-medium">{importation.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fecha de Creación:</span>
                  <span>{format(importation.createdAt, 'PPP', { locale: es })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Moneda Base:</span>
                  <span className="font-medium">{importation.currencyBase}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Incoterm:</span>
                  <span>{importation.meta?.incoterm || 'No especificado'}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Detalles</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total de Ítems:</span>
                  <span className="font-medium">{importation.items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total de Gastos:</span>
                  <span className="font-medium">{importation.expenses.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Proveedor:</span>
                  <span>{importation.meta?.supplier || 'No especificado'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Referencia:</span>
                  <span>{importation.meta?.reference || 'No especificado'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resumen de costos */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Resumen de Costos</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(calculationResult.subtotalBase)}
              </div>
              <div className="text-sm text-blue-800">Subtotal</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(calculationResult.cifBase)}
              </div>
              <div className="text-sm text-green-800">CIF</div>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {formatCurrency(calculationResult.dutyBase + calculationResult.taxesBase)}
              </div>
              <div className="text-sm text-yellow-800">Arancel + IVA</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(calculationResult.grandTotalBase)}
              </div>
              <div className="text-sm text-purple-800">Total General</div>
            </div>
          </div>
        </div>
      </div>

      {/* Desglose detallado */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Desglose Detallado</h3>
        </div>
        <div className="card-content">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-border">
              <thead>
                <tr className="bg-muted/50">
                  <th className="border border-border px-4 py-2 text-left">Concepto</th>
                  <th className="border border-border px-4 py-2 text-left">Base</th>
                  <th className="border border-border px-4 py-2 text-left">Porcentaje</th>
                  <th className="border border-border px-4 py-2 text-left">Monto</th>
                  <th className="border border-border px-4 py-2 text-left">Monto Base (CLP)</th>
                  <th className="border border-border px-4 py-2 text-left">Descripción</th>
                </tr>
              </thead>
              <tbody>
                {calculationResult.breakdown.map((item, index) => (
                  <tr key={index} className="border-b border-border">
                    <td className="border border-border px-4 py-2 font-medium">
                      {item.concept}
                    </td>
                    <td className="border border-border px-4 py-2 text-sm">
                      {item.base}
                    </td>
                    <td className="border border-border px-4 py-2 text-center">
                      {item.percentage ? `${item.percentage}%` : '-'}
                    </td>
                    <td className="border border-border px-4 py-2 text-right">
                      {item.amount > 0 ? formatCurrency(item.amount) : '-'}
                    </td>
                    <td className="border border-border px-4 py-2 text-right font-medium">
                      {formatCurrency(item.amountBase)}
                    </td>
                    <td className="border border-border px-4 py-2 text-sm text-muted-foreground">
                      {item.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Exportación */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Exportar Resultados</h3>
          <p className="card-description">
            Descarga los resultados en diferentes formatos
          </p>
        </div>
        <div className="card-content">
          <div className="flex space-x-4">
            <button onClick={handleExportCSV} className="btn-outline">
              📊 Exportar CSV
            </button>
            <button onClick={handleExportJSON} className="btn-outline">
              📄 Exportar JSON
            </button>
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            Los archivos se descargarán automáticamente a tu carpeta de descargas
          </p>
        </div>
      </div>

      {/* Consejos finales */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-medium text-green-900 mb-2">✅ ¡Importación Completada!</h3>
        <ul className="text-sm text-green-800 space-y-1">
          <li>• Todos los costos han sido calculados correctamente</li>
          <li>• Los datos se han guardado automáticamente</li>
          <li>• Puedes exportar los resultados para compartir o archivar</li>
          <li>• La importación está lista para su uso</li>
        </ul>
      </div>
    </div>
  );
}
