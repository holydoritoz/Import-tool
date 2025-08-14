import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '@/core/store/appStore';
import { Importation } from '@/core/models/types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Dashboard() {
  const { importations, addImportation, deleteImportation } = useAppStore();
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateNew = async () => {
    setIsCreating(true);
    try {
      const newImportation: Importation = {
        id: uuidv4(),
        name: 'Nueva Importación',
        createdAt: new Date(),
        currencyBase: 'CLP',
        items: [],
        expenses: [],
        meta: {
          incoterm: 'FOB',
        },
      };
      
      await addImportation(newImportation);
      // Redirigir al wizard
      window.location.href = `/imports/${newImportation.id}`;
    } catch (error) {
      console.error('Error creating importation:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDuplicate = async (importation: Importation) => {
    const duplicated: Importation = {
      ...importation,
      id: uuidv4(),
      name: `${importation.name} (Copia)`,
      createdAt: new Date(),
    };
    
    await addImportation(duplicated);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta importación?')) {
      await deleteImportation(id);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const formatter = new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: currency === 'CLP' ? 'CLP' : 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return formatter.format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Gestiona tus importaciones y calcula costos
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          disabled={isCreating}
          className="btn-primary"
        >
          {isCreating ? 'Creando...' : '+ Nueva Importación'}
        </button>
      </div>

      {importations.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold mb-2">No hay importaciones</h3>
          <p className="text-muted-foreground mb-4">
            Crea tu primera importación para empezar a calcular costos
          </p>
          <button onClick={handleCreateNew} className="btn-primary">
            Crear Primera Importación
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {importations.map((importation) => (
            <div key={importation.id} className="card">
              <div className="card-content">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold">
                        {importation.name}
                      </h3>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                        {importation.meta?.incoterm || 'N/A'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Creada:</span>
                        <div>{format(importation.createdAt, 'PPP', { locale: es })}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Moneda Base:</span>
                        <div>{importation.currencyBase}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Ítems:</span>
                        <div>{importation.items.length}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Gastos:</span>
                        <div>{importation.expenses.length}</div>
                      </div>
                    </div>

                    {importation.meta?.supplier && (
                      <div className="mt-2 text-sm">
                        <span className="text-muted-foreground">Proveedor:</span>
                        <span className="ml-2">{importation.meta.supplier}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Link
                      to={`/imports/${importation.id}`}
                      className="btn-outline"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => handleDuplicate(importation)}
                      className="btn-secondary"
                    >
                      Duplicar
                    </button>
                    <button
                      onClick={() => handleDelete(importation.id)}
                      className="btn-destructive"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
