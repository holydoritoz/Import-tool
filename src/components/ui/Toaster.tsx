import { useEffect, useState } from 'react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // Escuchar eventos de toast desde el store
    const handleToast = (event: CustomEvent) => {
      const { message, type = 'info' } = event.detail;
      const toast: Toast = {
        id: Date.now().toString(),
        message,
        type,
      };
      
      setToasts(prev => [...prev, toast]);
      
      // Auto-remover después de 3 segundos
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id));
      }, 3000);
    };

    window.addEventListener('show-toast', handleToast as EventListener);
    
    return () => {
      window.removeEventListener('show-toast', handleToast as EventListener);
    };
  }, []);

  const getToastStyles = (type: Toast['type']) => {
    const baseStyles = 'p-4 rounded-lg shadow-lg max-w-sm';
    switch (type) {
      case 'success':
        return `${baseStyles} bg-green-500 text-white`;
      case 'error':
        return `${baseStyles} bg-red-500 text-white`;
      default:
        return `${baseStyles} bg-blue-500 text-white`;
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <div key={toast.id} className={getToastStyles(toast.type)}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}

// Función helper para mostrar toasts
export const showToast = (message: string, type: Toast['type'] = 'info') => {
  window.dispatchEvent(new CustomEvent('show-toast', {
    detail: { message, type }
  }));
};
