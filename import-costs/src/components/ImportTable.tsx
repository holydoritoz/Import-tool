import { useState } from 'react';
import { useImportStore } from '../core/store/importStore';
import { ImportRecord } from '../core/store/importStore';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table';

const columnHelper = createColumnHelper<ImportRecord>();

export function ImportTable() {
  const { records, deleteRecord, deleteSelectedRecords, selectedRecords, setSelectedRecords, toggleRecordSelection } = useImportStore();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const columns = [
    columnHelper.display({
      id: 'select',
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      ),
    }),
    columnHelper.accessor('productName', {
      header: 'Producto',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('quantity', {
      header: 'Cantidad',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('unitPrice', {
      header: 'Precio Unitario',
      cell: info => `$${info.getValue().toFixed(2)}`,
    }),
    columnHelper.accessor('currency', {
      header: 'Moneda',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('totalPriceUSD', {
      header: 'Total USD',
      cell: info => `$${info.getValue().toFixed(2)}`,
    }),
    columnHelper.accessor('category', {
      header: 'Categoría',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('supplier', {
      header: 'Proveedor',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('importDate', {
      header: 'Fecha',
      cell: info => new Date(info.getValue()).toLocaleDateString(),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <button
          onClick={() => deleteRecord(row.original.id)}
          className="text-red-600 hover:text-red-800 text-sm font-medium"
        >
          Eliminar
        </button>
      ),
    }),
  ];

  const table = useReactTable({
    data: records,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const handleSelectAll = () => {
    if (selectedRecords.length === records.length) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords(records.map(record => record.id));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const totalValue = records.reduce((sum, record) => sum + record.totalPriceUSD, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Registros de Importación</h2>
          <p className="text-gray-600">
            {records.length} registros • Valor total: {formatCurrency(totalValue)}
          </p>
        </div>
        {selectedRecords.length > 0 && (
          <button
            onClick={deleteSelectedRecords}
            className="btn-primary bg-red-600 hover:bg-red-700"
          >
            🗑️ Eliminar Seleccionados ({selectedRecords.length})
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <input
              id="search"
              type="text"
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              placeholder="Buscar en todos los campos..."
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Seleccionar Todo
            </label>
            <input
              type="checkbox"
              checked={selectedRecords.length === records.length && records.length > 0}
              onChange={handleSelectAll}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center space-x-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <span className="text-gray-400">
                            {header.column.getIsSorted() === 'asc' ? '↑' : 
                             header.column.getIsSorted() === 'desc' ? '↓' : '↕'}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => (
                  <tr
                    key={row.id}
                    className={row.getIsSelected() ? 'bg-blue-50' : 'hover:bg-gray-50'}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                    <div className="text-4xl mb-4">📋</div>
                    <p className="text-lg font-medium">No hay registros</p>
                    <p className="text-sm">Importa un archivo CSV para comenzar</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      {records.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-sm font-medium text-gray-500">Total Registros</p>
            <p className="text-2xl font-semibold text-gray-900">{records.length}</p>
          </div>
          <div className="card text-center">
            <p className="text-sm font-medium text-gray-500">Valor Total</p>
            <p className="text-2xl font-semibold text-green-600">{formatCurrency(totalValue)}</p>
          </div>
          <div className="card text-center">
            <p className="text-sm font-medium text-gray-500">Precio Promedio</p>
            <p className="text-2xl font-semibold text-blue-600">
              {formatCurrency(totalValue / records.length)}
            </p>
          </div>
          <div className="card text-center">
            <p className="text-sm font-medium text-gray-500">Seleccionados</p>
            <p className="text-2xl font-semibold text-purple-600">{selectedRecords.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
