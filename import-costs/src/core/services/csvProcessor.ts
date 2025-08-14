import { ImportRecord, FileUploadResult, ImportSummary } from '../store/importStore';
import { useImportStore } from '../store/importStore';

export class CSVProcessor {
  static async processFile(file: File): Promise<FileUploadResult> {
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        throw new Error('El archivo debe tener al menos una fila de encabezados y una fila de datos');
      }
      
      const headers = this.parseHeaders(lines[0]);
      const records: ImportRecord[] = [];
      const errors: string[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        try {
          const record = this.parseLine(lines[i], headers, i + 1);
          if (record) {
            records.push(record);
          }
        } catch (error) {
          errors.push(`Línea ${i + 1}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        }
      }
      
      const summary = this.calculateSummary(records);
      
      return {
        success: errors.length === 0,
        records,
        errors,
        summary,
      };
    } catch (error) {
      return {
        success: false,
        records: [],
        errors: [error instanceof Error ? error.message : 'Error al procesar el archivo'],
        summary: this.calculateSummary([]),
      };
    }
  }
  
  private static parseHeaders(headerLine: string): string[] {
    return headerLine
      .split(',')
      .map(header => header.trim().replace(/"/g, ''))
      .filter(header => header.length > 0);
  }
  
  private static parseLine(line: string, headers: string[], lineNumber: number): ImportRecord | null {
    const values = this.parseCSVLine(line);
    
    if (values.length !== headers.length) {
      throw new Error(`Número de columnas no coincide con los encabezados`);
    }
    
    const data: Record<string, string> = {};
    headers.forEach((header, index) => {
      data[header] = values[index]?.trim() || '';
    });
    
    // Validar campos requeridos
    const requiredFields = ['productName', 'quantity', 'unitPrice', 'currency', 'category', 'supplier'];
    for (const field of requiredFields) {
      if (!data[field]) {
        throw new Error(`Campo requerido '${field}' está vacío`);
      }
    }
    
    // Parsear y validar datos
    const quantity = this.parseNumber(data.quantity, 'cantidad');
    const unitPrice = this.parseNumber(data.unitPrice, 'precio unitario');
    const currency = data.currency.toUpperCase();
    
    // Obtener tasa de cambio
    const store = useImportStore.getState();
    const exchangeRate = store.getActiveExchangeRate(currency);
    if (!exchangeRate) {
      throw new Error(`No se encontró tasa de cambio para la moneda ${currency}`);
    }
    
    // Calcular precio total en USD
    const totalPriceUSD = (unitPrice * quantity * exchangeRate.rate);
    
    return {
      id: '', // Se asignará en el store
      productName: data.productName,
      quantity,
      unitPrice,
      currency,
      exchangeRate: exchangeRate.rate,
      totalPriceUSD,
      category: data.category,
      supplier: data.supplier,
      importDate: data.importDate || new Date().toISOString().split('T')[0],
      notes: data.notes || '',
    };
  }
  
  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }
  
  private static parseNumber(value: string, fieldName: string): number {
    const num = parseFloat(value.replace(/[^\d.-]/g, ''));
    if (isNaN(num) || num < 0) {
      throw new Error(`El campo '${fieldName}' debe ser un número válido mayor o igual a 0`);
    }
    return num;
  }
  
  private static calculateSummary(records: ImportRecord[]): ImportSummary {
    const totalRecords = records.length;
    const totalValueUSD = records.reduce((sum, record) => sum + record.totalPriceUSD, 0);
    const averagePriceUSD = totalRecords > 0 ? totalValueUSD / totalRecords : 0;
    
    const categories: Record<string, number> = {};
    const suppliers: Record<string, number> = {};
    
    records.forEach(record => {
      categories[record.category] = (categories[record.category] || 0) + 1;
      suppliers[record.supplier] = (suppliers[record.supplier] || 0) + 1;
    });
    
    return {
      totalRecords,
      totalValueUSD,
      averagePriceUSD,
      categories,
      suppliers,
    };
  }
  
  static generateTemplate(): string {
    const headers = [
      'productName',
      'quantity',
      'unitPrice',
      'currency',
      'category',
      'supplier',
      'importDate',
      'notes'
    ];
    
    const example = [
      'Producto Ejemplo',
      '10',
      '25.50',
      'EUR',
      'Electrónicos',
      'Proveedor ABC',
      '2024-01-15',
      'Nota de ejemplo'
    ];
    
    return [headers.join(','), example.join(',')].join('\n');
  }
}
