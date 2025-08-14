import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '@/core/store/appStore';
import { Importation } from '@/core/models/types';
import { calculateImportation } from '@/core/calc/importation';
import BasicInfoStep from './steps/BasicInfoStep';
import ItemsStep from './steps/ItemsStep';
import ExpensesStep from './steps/ExpensesStep';
import RatesStep from './steps/RatesStep';
import SummaryStep from './steps/SummaryStep';

const STEPS = [
  { id: 1, title: 'Datos Básicos', description: 'Información general de la importación' },
  { id: 2, title: 'Ítems', description: 'Productos a importar' },
  { id: 3, title: 'Gastos', description: 'Costos adicionales y conceptos' },
  { id: 4, title: 'Tipos de Cambio', description: 'Configuración de monedas' },
  { id: 5, title: 'Resumen', description: 'Revisión y exportación' },
];

export default function ImportWizard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    getCurrentImportation, 
    updateImportation, 
    currencies, 
    concepts, 
    rateTable 
  } = useAppStore();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [importation, setImportation] = useState<Importation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (id === 'new') {
      // Crear nueva importación
      const newImportation: Importation = {
        id: 'new',
        name: 'Nueva Importación',
        createdAt: new Date(),
        currencyBase: 'CLP',
        items: [],
        expenses: [],
        meta: {
          incoterm: 'FOB',
        },
      };
      setImportation(newImportation);
      setIsLoading(false);
    } else {
      // Cargar importación existente
      const existing = getCurrentImportation();
      if (existing) {
        setImportation(existing);
      } else {
        // Si no existe, redirigir al dashboard
        navigate('/');
        return;
      }
      setIsLoading(false);
    }
  }, [id, getCurrentImportation, navigate]);

  useEffect(() => {
    if (importation && hasChanges) {
      const timeoutId = setTimeout(() => {
        handleAutoSave();
      }, 800);

      return () => clearTimeout(timeoutId);
    }
  }, [importation, hasChanges]);

  const handleAutoSave = async () => {
    if (importation && importation.id !== 'new') {
      try {
        await updateImportation(importation);
        setHasChanges(false);
      } catch (error) {
        console.error('Error auto-saving:', error);
      }
    }
  };

  const handleImportationChange = (updatedImportation: Importation) => {
    setImportation(updatedImportation);
    setHasChanges(true);
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    if (importation && importation.id === 'new') {
      // Generar nuevo ID y guardar
      const savedImportation = { ...importation, id: crypto.randomUUID() };
      await updateImportation(savedImportation);
      navigate(`/imports/${savedImportation.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Cargando importación...</p>
        </div>
      </div>
    );
  }

  if (!importation) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Importación no encontrada</h2>
        <button onClick={() => navigate('/')} className="btn-primary">
          Volver al Dashboard
        </button>
      </div>
    );
  }

  // Calcular resultados si hay datos suficientes
  const calculationResult = importation.items.length > 0 && currencies.length > 0
    ? calculateImportation(importation, rateTable, concepts)
    : null;

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep
            importation={importation}
            onChange={handleImportationChange}
          />
        );
      case 2:
        return (
          <ItemsStep
            importation={importation}
            currencies={currencies}
            onChange={handleImportationChange}
          />
        );
      case 3:
        return (
          <ExpensesStep
            importation={importation}
            concepts={concepts}
            currencies={currencies}
            onChange={handleImportationChange}
          />
        );
      case 4:
        return (
          <RatesStep
            currencies={currencies}
            rateTable={rateTable}
          />
        );
      case 5:
        return (
          <SummaryStep
            importation={importation}
            calculationResult={calculationResult}
            onExport={() => {/* Implementar exportación */}}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{importation.name}</h1>
          <p className="text-muted-foreground">
            {id === 'new' ? 'Creando nueva importación' : 'Editando importación'}
          </p>
        </div>
        {id === 'new' && (
          <button onClick={handleSave} className="btn-primary">
            Guardar Importación
          </button>
        )}
      </div>

      {/* Progress Steps */}
      <div className="flex items-center space-x-4">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                currentStep >= step.id
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'border-muted-foreground text-muted-foreground'
              }`}
            >
              {currentStep > step.id ? '✓' : step.id}
            </div>
            <div className="ml-3">
              <div className={`text-sm font-medium ${
                currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step.title}
              </div>
              <div className="text-xs text-muted-foreground">
                {step.description}
              </div>
            </div>
            {index < STEPS.length - 1 && (
              <div className={`w-16 h-0.5 ml-3 ${
                currentStep > step.id ? 'bg-primary' : 'bg-muted'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="card">
        <div className="card-content">
          {renderStep()}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 1}
          className="btn-outline"
        >
          Anterior
        </button>
        
        <div className="flex space-x-2">
          {currentStep < STEPS.length ? (
            <button onClick={handleNext} className="btn-primary">
              Siguiente
            </button>
          ) : (
            <button onClick={() => navigate('/')} className="btn-primary">
              Finalizar
            </button>
          )}
        </div>
      </div>

      {/* Auto-save indicator */}
      {hasChanges && (
        <div className="text-center text-sm text-muted-foreground">
          Guardando automáticamente...
        </div>
      )}
    </div>
  );
}
