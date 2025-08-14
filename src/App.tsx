import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAppStore } from '@/core/store/appStore';
import { initializeSeeds } from '@/core/utils/seeds';
import Dashboard from '@/features/imports/Dashboard';
import ImportWizard from '@/features/imports/ImportWizard';
import Sidebar from '@/components/Sidebar';
import { Toaster } from '@/components/ui/Toaster';

function App() {
  const { 
    currencies, 
    concepts, 
    setCurrencies, 
    setConcepts, 
    setRateTable,
    addImportation 
  } = useAppStore();

  useEffect(() => {
    // Inicializar datos de ejemplo si no existen
    const initializeData = async () => {
      if (currencies.length === 0 || concepts.length === 0) {
        try {
          const seeds = await initializeSeeds();
          
          if (currencies.length === 0) {
            setCurrencies(seeds.currencies);
            // Crear tabla de tipos de cambio
            const rateTable: Record<string, number> = {};
            seeds.currencies.forEach(curr => {
              rateTable[curr.code] = curr.rateToBase;
            });
            setRateTable(rateTable);
          }
          
          if (concepts.length === 0) {
            setConcepts(seeds.concepts);
          }
          
          // Agregar importación de ejemplo
          await addImportation(seeds.importation);
        } catch (error) {
          console.error('Error initializing seeds:', error);
        }
      }
    };

    initializeData();
  }, [currencies.length, concepts.length, setCurrencies, setConcepts, setRateTable, addImportation]);

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/imports/:id" element={<ImportWizard />} />
            </Routes>
          </main>
        </div>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;
