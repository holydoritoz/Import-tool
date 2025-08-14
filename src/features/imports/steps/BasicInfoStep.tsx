import { Importation } from '@/core/models/types';

interface BasicInfoStepProps {
  importation: Importation;
  onChange: (importation: Importation) => void;
}

export default function BasicInfoStep({ importation, onChange }: BasicInfoStepProps) {
  const handleChange = (field: keyof Importation, value: any) => {
    onChange({
      ...importation,
      [field]: value,
    });
  };

  const handleMetaChange = (field: keyof Importation['meta'], value: any) => {
    onChange({
      ...importation,
      meta: {
        ...importation.meta,
        [field]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Información Básica</h2>
        <p className="text-muted-foreground mb-6">
          Configura los datos generales de tu importación
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nombre de la importación */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-2">
            Nombre de la Importación *
          </label>
          <input
            id="name"
            type="text"
            value={importation.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="input w-full"
            placeholder="Ej: Importación de Electrónicos"
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            Un nombre descriptivo para identificar tu importación
          </p>
        </div>

        {/* Moneda Base */}
        <div>
          <label htmlFor="currencyBase" className="block text-sm font-medium mb-2">
            Moneda Base *
          </label>
          <select
            id="currencyBase"
            value={importation.currencyBase}
            onChange={(e) => handleChange('currencyBase', e.target.value)}
            className="input w-full"
            required
          >
            <option value="CLP">Peso Chileno (CLP)</option>
            <option value="USD">Dólar Estadounidense (USD)</option>
            <option value="EUR">Euro (EUR)</option>
          </select>
          <p className="text-xs text-muted-foreground mt-1">
            Moneda en la que se calcularán todos los costos finales
          </p>
        </div>

        {/* Incoterm */}
        <div>
          <label htmlFor="incoterm" className="block text-sm font-medium mb-2">
            Incoterm
          </label>
          <select
            id="incoterm"
            value={importation.meta?.incoterm || ''}
            onChange={(e) => handleMetaChange('incoterm', e.target.value)}
            className="input w-full"
          >
            <option value="">Seleccionar incoterm</option>
            <option value="EXW">EXW - Ex Works</option>
            <option value="FCA">FCA - Free Carrier</option>
            <option value="CPT">CPT - Carriage Paid To</option>
            <option value="CIP">CIP - Carriage and Insurance Paid To</option>
            <option value="DAP">DAP - Delivered at Place</option>
            <option value="DPU">DPU - Delivered at Place Unloaded</option>
            <option value="DDP">DDP - Delivered Duty Paid</option>
            <option value="FAS">FAS - Free Alongside Ship</option>
            <option value="FOB">FOB - Free On Board</option>
            <option value="CFR">CFR - Cost and Freight</option>
            <option value="CIF">CIF - Cost, Insurance and Freight</option>
          </select>
          <p className="text-xs text-muted-foreground mt-1">
            Términos de entrega que definen responsabilidades
          </p>
        </div>

        {/* Proveedor */}
        <div>
          <label htmlFor="supplier" className="block text-sm font-medium mb-2">
            Proveedor
          </label>
          <input
            id="supplier"
            type="text"
            value={importation.meta?.supplier || ''}
            onChange={(e) => handleMetaChange('supplier', e.target.value)}
            className="input w-full"
            placeholder="Nombre del proveedor"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Nombre de la empresa proveedora
          </p>
        </div>

        {/* Referencia */}
        <div>
          <label htmlFor="reference" className="block text-sm font-medium mb-2">
            Referencia
          </label>
          <input
            id="reference"
            type="text"
            value={importation.meta?.reference || ''}
            onChange={(e) => handleMetaChange('reference', e.target.value)}
            className="input w-full"
            placeholder="PO, Factura, etc."
          />
          <p className="text-xs text-muted-foreground mt-1">
            Número de orden de compra o factura
          </p>
        </div>

        {/* Fecha de Creación */}
        <div>
          <label htmlFor="createdAt" className="block text-sm font-medium mb-2">
            Fecha de Creación
          </label>
          <input
            id="createdAt"
            type="date"
            value={importation.createdAt.toISOString().split('T')[0]}
            onChange={(e) => handleChange('createdAt', new Date(e.target.value))}
            className="input w-full"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Fecha en que se creó la importación
          </p>
        </div>
      </div>

      {/* Información adicional */}
      <div className="bg-muted/50 p-4 rounded-lg">
        <h3 className="font-medium mb-2">💡 Consejos</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• El <strong>Incoterm</strong> determina quién paga el flete y seguro</li>
          <li>• La <strong>moneda base</strong> será la moneda de todos los cálculos finales</li>
          <li>• Incluye una <strong>referencia</strong> para facilitar el seguimiento</li>
        </ul>
      </div>
    </div>
  );
}
