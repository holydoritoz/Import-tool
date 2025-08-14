import { useState } from 'react';
import { Currency, RateTable } from '@/core/models/types';
import { useAppStore } from '@/core/store/appStore';

interface RatesStepProps {
  currencies: Currency[];
  rateTable: RateTable;
}

export default function RatesStep({ currencies, rateTable }: RatesStepProps) {
  const { updateCurrency } = useAppStore();
  const [editingRates, setEditingRates] = useState<RateTable>({ ...rateTable });

  const handleRateChange = (currencyCode: string, newRate: number) => {
    setEditingRates(prev => ({
      ...prev,
      [currencyCode]: newRate,
    }));
  };

  const handleSaveRates = async () => {
    try {
      // Actualizar cada moneda con su nuevo tipo de cambio
      for (const [currencyCode, rate] of Object.entries(editingRates)) {
        const currency = currencies.find(c => c.code === currencyCode);
        if (currency) {
          await updateCurrency({
            ...currency,
            rateToBase: rate,
          });
        }
      }
      alert('Tipos de cambio actualizados correctamente');
    } catch (error) {
      console.error('Error updating rates:', error);
      alert('Error al actualizar los tipos de cambio');
    }
  };

  const handleResetToBase = (currencyCode: string) => {
    if (currencyCode === 'CLP') {
      handleRateChange(currencyCode, 1.0);
    } else {
      // Para otras monedas, usar un valor por defecto
      const defaultRates: Record<string, number> = {
        USD: 0.001, // 1 USD = 1000 CLP
        EUR: 0.0009, // 1 EUR = 1100 CLP
      };
      handleRateChange(currencyCode, defaultRates[currencyCode] || 1.0);
    }
  };

  const formatRate = (rate: number) => {
    if (rate >= 1) {
      return rate.toFixed(2);
    } else if (rate >= 0.01) {
      return rate.toFixed(4);
    } else {
      return rate.toFixed(6);
    }
  };

  const getRateDescription = (currencyCode: string, rate: number) => {
    if (currencyCode === 'CLP') {
      return 'Moneda base (1 CLP = 1 CLP)';
    }
    
    if (rate >= 1) {
      return `1 ${currencyCode} = ${rate.toFixed(2)} CLP`;
    } else {
      return `1 CLP = ${(1 / rate).toFixed(2)} ${currencyCode}`;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Tipos de Cambio</h2>
        <p className="text-muted-foreground mb-6">
          Configura los tipos de cambio para convertir todas las monedas a la moneda base
        </p>
      </div>

      {/* Información */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">💡 Cómo funcionan los tipos de cambio</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Moneda Base (CLP):</strong> Siempre tiene valor 1.0</li>
          <li>• <strong>Otras monedas:</strong> Indican cuántos CLP equivalen a 1 unidad de esa moneda</li>
          <li>• <strong>Ejemplo:</strong> Si 1 USD = 1000 CLP, entonces el tipo de cambio es 1000</li>
          <li>• <strong>Ejemplo:</strong> Si 1 EUR = 1100 CLP, entonces el tipo de cambio es 1100</li>
        </ul>
      </div>

      {/* Tabla de tipos de cambio */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Configuración de Monedas</h3>
          <p className="card-description">
            Edita los tipos de cambio haciendo clic en los valores
          </p>
        </div>
        <div className="card-content">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-border">
              <thead>
                <tr className="bg-muted/50">
                  <th className="border border-border px-4 py-2 text-left">Moneda</th>
                  <th className="border border-border px-4 py-2 text-left">Símbolo</th>
                  <th className="border border-border px-4 py-2 text-left">Tipo de Cambio</th>
                  <th className="border border-border px-4 py-2 text-left">Descripción</th>
                  <th className="border border-border px-4 py-2 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {currencies.map((currency) => (
                  <tr key={currency.code} className="border-b border-border">
                    <td className="border border-border px-4 py-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{currency.code}</span>
                        {currency.code === 'CLP' && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                            Base
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="border border-border px-4 py-2">
                      <span className="text-lg">{currency.symbol}</span>
                    </td>
                    <td className="border border-border px-4 py-2">
                      <input
                        type="number"
                        min="0.000001"
                        step="0.000001"
                        value={editingRates[currency.code] || 0}
                        onChange={(e) => handleRateChange(currency.code, parseFloat(e.target.value) || 0)}
                        className="input w-full text-center"
                        disabled={currency.code === 'CLP'}
                      />
                    </td>
                    <td className="border border-border px-4 py-2">
                      <span className="text-sm text-muted-foreground">
                        {getRateDescription(currency.code, editingRates[currency.code] || 0)}
                      </span>
                    </td>
                    <td className="border border-border px-4 py-2">
                      {currency.code !== 'CLP' && (
                        <button
                          onClick={() => handleResetToBase(currency.code)}
                          className="btn-outline text-xs px-2 py-1"
                        >
                          Restablecer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card-footer">
          <button onClick={handleSaveRates} className="btn-primary">
            Guardar Tipos de Cambio
          </button>
        </div>
      </div>

      {/* Ejemplos de conversión */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Ejemplos de Conversión</h3>
          <p className="card-description">
            Ve cómo se convierten los montos con los tipos de cambio actuales
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Conversión a CLP (Moneda Base)</h4>
              <div className="space-y-2 text-sm">
                {currencies.filter(c => c.code !== 'CLP').map(currency => {
                  const rate = editingRates[currency.code] || 0;
                  const exampleAmount = 100;
                  const convertedAmount = exampleAmount * rate;
                  
                  return (
                    <div key={currency.code} className="flex justify-between">
                      <span>{exampleAmount} {currency.code} =</span>
                      <span className="font-medium">
                        {convertedAmount.toLocaleString()} CLP
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Conversión desde CLP</h4>
              <div className="space-y-2 text-sm">
                {currencies.filter(c => c.code !== 'CLP').map(currency => {
                  const rate = editingRates[currency.code] || 0;
                  const exampleAmount = 1000;
                  const convertedAmount = exampleAmount / rate;
                  
                  return (
                    <div key={currency.code} className="flex justify-between">
                      <span>{exampleAmount} CLP =</span>
                      <span className="font-medium">
                        {convertedAmount.toFixed(2)} {currency.code}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notas importantes */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-medium text-yellow-900 mb-2">⚠️ Notas Importantes</h3>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Los tipos de cambio se aplican automáticamente en todos los cálculos</li>
          <li>• Asegúrate de usar tipos de cambio actualizados para obtener resultados precisos</li>
          <li>• La moneda base (CLP) siempre tiene valor 1.0 y no se puede cambiar</li>
          <li>• Los cambios se guardan automáticamente en tu navegador</li>
        </ul>
      </div>
    </div>
  );
}
