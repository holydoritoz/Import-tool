import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '@/core/store/appStore';

export default function Sidebar() {
  const location = useLocation();
  const { importations } = useAppStore();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/rates', label: 'Tipos de Cambio', icon: '💱' },
    { path: '/concepts', label: 'Conceptos', icon: '📋' },
  ];

  return (
    <aside className="w-64 bg-card border-r min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-primary">Import Costs</h1>
        <p className="text-sm text-muted-foreground">Calculadora de costos</p>
      </div>

      <nav className="space-y-2 mb-8">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location.pathname === item.path
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">
          Importaciones Recientes
        </h3>
        <div className="space-y-2">
          {importations.slice(0, 5).map((imp) => (
            <Link
              key={imp.id}
              to={`/imports/${imp.id}`}
              className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                location.pathname === `/imports/${imp.id}`
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <div className="truncate">{imp.name}</div>
              <div className="text-xs text-muted-foreground">
                {imp.createdAt.toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-auto">
        <Link
          to="/imports/new"
          className="btn-primary w-full justify-center"
        >
          + Nueva Importación
        </Link>
      </div>
    </aside>
  );
}
