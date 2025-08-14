import { useState, useRef } from 'react';
import { useImportStore } from '../core/store/importStore';
import { CSVProcessor } from '../core/services/csvProcessor';
import { FileUploadResult } from '../core/store/importStore';

export function FileUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<FileUploadResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { addRecord } = useImportStore();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  const processFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Por favor selecciona un archivo CSV');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await CSVProcessor.processFile(file);
      setResult(result);
      
      if (result.success && result.records.length > 0) {
        // Agregar registros al store
        result.records.forEach(record => {
          addRecord(record);
        });
      }
    } catch (error) {
      console.error('Error processing file:', error);
      setResult({
        success: false,
        records: [],
        errors: ['Error al procesar el archivo'],
        summary: {
          totalRecords: 0,
          totalValueUSD: 0,
          averagePriceUSD: 0,
          categories: {},
          suppliers: {},
        },
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadTemplate = () => {
    const template = CSVProcessor.generateTemplate();
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearResult = () => {
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Importar Archivo</h2>
        <p className="text-gray-600">Carga un archivo CSV con tus datos de importación</p>
      </div>

      {/* File Upload Area */}
      <div className="card">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center ${
            isDragging
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="space-y-4">
            <div className="text-4xl">📁</div>
            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragging ? 'Suelta el archivo aquí' : 'Arrastra y suelta tu archivo CSV'}
              </p>
              <p className="text-gray-500 mt-2">
                o haz clic para seleccionar un archivo
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary"
              disabled={isProcessing}
            >
              {isProcessing ? 'Procesando...' : 'Seleccionar Archivo'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* Template Download */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Plantilla CSV</h3>
        <p className="text-gray-600 mb-4">
          Descarga nuestra plantilla para asegurarte de que tu archivo tenga el formato correcto.
        </p>
        <button onClick={downloadTemplate} className="btn-secondary">
          📥 Descargar Plantilla
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Resultados del Procesamiento</h3>
            <button onClick={clearResult} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>

          {result.success ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <span className="text-green-400 text-lg">✅</span>
                  </div>
                  <div className="ml-3">
                    <h4 className="text-sm font-medium text-green-800">
                      Archivo procesado exitosamente
                    </h4>
                    <p className="text-sm text-green-700 mt-1">
                      Se importaron {result.records.length} registros
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-500">Total Registros</p>
                  <p className="text-2xl font-semibold text-gray-900">{result.summary.totalRecords}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-500">Valor Total USD</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    ${result.summary.totalValueUSD.toFixed(2)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-500">Precio Promedio</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    ${result.summary.averagePriceUSD.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-red-400 text-lg">❌</span>
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-red-800">
                    Error al procesar el archivo
                  </h4>
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc pl-5 space-y-1">
                      {result.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
