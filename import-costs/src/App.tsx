import { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { ImportTable } from './components/ImportTable';
import { ExchangeRates } from './components/ExchangeRates';
import { ImportRules } from './components/ImportRules';
import { Dashboard } from './components/Dashboard';
import { useImportStore } from './core/store/importStore';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Use simple selectors to avoid infinite loops
  const records = useImportStore(state => state.records);
  const totalRecords = records.length;
  const totalValueUSD = records.reduce((sum, record) => sum + record.totalPriceUSD, 0);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'import', label: 'Importar', icon: '📁' },
    { id: 'records', label: 'Registros', icon: '📋' },
    { id: 'rates', label: 'Tasas', icon: '💱' },
    { id: 'rules', label: 'Reglas', icon: '⚙️' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'import':
        return <FileUpload />;
      case 'records':
        return <ImportTable />;
      case 'rates':
        return <ExchangeRates />;
      case 'rules':
        return <ImportRules />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                🚢 Import Costs Tool
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Total: {totalRecords} registros
              </span>
              <span className="text-sm font-medium text-green-600">
                ${totalValueUSD.toFixed(2)} USD
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
