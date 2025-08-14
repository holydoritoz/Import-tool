# Import Costs Calculator 📦💰

Una aplicación web completa para gestionar importaciones y calcular costos de forma transparente y offline.

## 🎯 Características Principales

- **Gestión Completa de Importaciones**: Crear, editar, duplicar y eliminar importaciones
- **Cálculo Automático de Costos**: Subtotal, CIF/FOB, aranceles, IVA, flete, seguro y otros gastos
- **Soporte Multi-Moneda**: Tipos de cambio editables por el usuario
- **Conceptos Predefinidos**: Catálogo de gastos comunes (aranceles, impuestos, flete, etc.)
- **Persistencia Offline**: Datos guardados localmente con IndexedDB
- **PWA Instalable**: Funciona como aplicación nativa en móvil y desktop
- **Exportación de Datos**: CSV y JSON para análisis externo
- **Autoguardado**: Guardado automático cada 800ms

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ 
- npm o yarn

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd import-costs

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Construir para producción
npm run build

# Previsualizar build
npm run preview
```

### Scripts Disponibles

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Construir para producción
npm run preview      # Previsualizar build
npm run test         # Ejecutar tests
npm run test:ui      # Tests con interfaz visual
npm run test:run     # Tests en modo CI
npm run lint         # Verificar código
npm run lint:fix     # Corregir problemas de linting
npm run format       # Formatear código
npm run typecheck    # Verificar tipos TypeScript
```

## 🏗️ Arquitectura

### Stack Tecnológico

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Estilos**: Tailwind CSS
- **Estado**: Zustand
- **Formularios**: React Hook Form + Zod
- **Persistencia**: LocalForage (IndexedDB)
- **PWA**: Vite PWA Plugin
- **Testing**: Vitest + React Testing Library

### Estructura de Carpetas

```
src/
├── app/                 # Rutas y layout principal
├── components/          # Componentes UI reutilizables
├── features/           # Funcionalidades por dominio
│   ├── imports/        # Gestión de importaciones
│   ├── rates/          # Tipos de cambio
│   └── rules/          # Reglas de cálculo
├── core/               # Lógica de negocio
│   ├── models/         # Tipos TypeScript y schemas Zod
│   ├── services/       # Repositorios y servicios
│   ├── calc/           # Motor de cálculos
│   └── utils/          # Utilidades y helpers
├── styles/             # Estilos globales
└── tests/              # Tests unitarios y de integración
```

## 📊 Modelos de Datos

### Importation
```typescript
interface Importation {
  id: string;
  name: string;
  createdAt: Date;
  currencyBase: string;
  items: ImportItem[];
  expenses: ImportExpense[];
  meta?: {
    incoterm?: 'FOB' | 'CIF' | 'EXW' | string;
    supplier?: string;
    reference?: string;
  };
}
```

### Currency
```typescript
interface Currency {
  code: string;        // CLP, USD, EUR
  symbol: string;      // $, US$, €
  rateToBase: number;  // Tipo de cambio a moneda base
}
```

### ExpenseConcept
```typescript
interface ExpenseConcept {
  id: string;
  name: string;
  type: 'tax' | 'duty' | 'freight' | 'insurance' | 'service' | 'other';
  formula?: string;
  isPercentage?: boolean;
  appliesOn?: string[];
  defaultRate?: number;
}
```

## 🧮 Motor de Cálculos

El motor de cálculos implementa las siguientes reglas:

1. **Subtotal**: Suma de todos los ítems convertidos a moneda base
2. **CIF**: Subtotal + Flete + Seguro
3. **Aranceles**: Porcentaje configurable sobre base seleccionada
4. **Impuestos**: Porcentaje configurable sobre base seleccionada
5. **Total General**: CIF + Aranceles + Impuestos + Otros gastos

### Fórmulas de Ejemplo

- **Arancel**: 6% sobre CIF
- **IVA**: 19% sobre (CIF + Arancel)
- **Flete**: Monto fijo por contenedor
- **Seguro**: 0.5% sobre subtotal

## 💱 Configuración de Monedas

### Moneda Base
- **CLP (Peso Chileno)**: Moneda base por defecto (rate = 1.0)
- Configurable desde la interfaz de usuario

### Tipos de Cambio
- **USD**: 1 USD = 1000 CLP (ejemplo)
- **EUR**: 1 EUR = 1100 CLP (ejemplo)
- Todos los tipos de cambio son editables por el usuario

## 🔧 Configuración

### Variables de Entorno
```bash
# No se requieren variables de entorno para el MVP
# La aplicación funciona completamente offline
```

### Personalización de Estilos
Los estilos se pueden personalizar editando:
- `src/styles/index.css` - Variables CSS y estilos globales
- `tailwind.config.js` - Configuración de Tailwind CSS

## 📱 PWA (Progressive Web App)

### Características
- **Instalable**: Agregar a pantalla de inicio
- **Offline**: Funciona sin conexión a internet
- **Responsive**: Adaptable a todos los dispositivos
- **Manifest**: Configuración de la aplicación

### Instalación
1. Abrir la aplicación en Chrome/Edge
2. Hacer clic en el ícono de instalación en la barra de direcciones
3. Seleccionar "Instalar"

## 🧪 Testing

### Ejecutar Tests
```bash
# Tests unitarios
npm run test

# Tests con interfaz visual
npm run test:ui

# Tests en modo CI
npm run test:run
```

### Cobertura de Tests
- **Motor de Cálculos**: 100% de cobertura
- **Conversión de Monedas**: Tests completos
- **Validaciones**: Schemas Zod probados
- **Componentes**: Tests de renderizado básicos

## 📦 Despliegue

### Build de Producción
```bash
npm run build
```

Los archivos se generan en la carpeta `dist/` lista para desplegar en cualquier servidor web estático.

### Servidores Soportados
- Netlify
- Vercel
- GitHub Pages
- Apache/Nginx
- Cualquier servidor de archivos estáticos

## 🔄 Flujo de Trabajo

### 1. Crear Importación
- Nombre y datos básicos
- Seleccionar moneda base e incoterm

### 2. Agregar Ítems
- Descripción, cantidad y precio unitario
- Moneda del ítem
- Notas adicionales

### 3. Configurar Gastos
- Conceptos predefinidos (aranceles, IVA, flete)
- Gastos personalizados
- Porcentajes o montos fijos

### 4. Ajustar Tipos de Cambio
- Configurar tasas de conversión
- Moneda base siempre = 1.0

### 5. Revisar y Exportar
- Resumen completo de costos
- Desglose detallado
- Exportar a CSV/JSON

## 🚧 Roadmap

### Próximas Funcionalidades
- [ ] API de tipos de cambio en tiempo real
- [ ] Múltiples monedas base
- [ ] Plantillas de importación
- [ ] Historial de cambios
- [ ] Backup en la nube
- [ ] Reportes avanzados
- [ ] Integración con sistemas ERP

### Mejoras Técnicas
- [ ] Tests de integración
- [ ] Performance optimizations
- [ ] Internacionalización (i18n)
- [ ] Temas oscuro/claro
- [ ] Accesibilidad mejorada

## 🤝 Contribución

### Guías de Contribución
1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

### Estándares de Código
- **TypeScript**: Tipado estricto
- **ESLint**: Reglas de linting
- **Prettier**: Formateo automático
- **Husky**: Pre-commit hooks

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

### Problemas Comunes
- **La aplicación no funciona offline**: Verificar que el service worker esté registrado
- **Los datos no se guardan**: Verificar permisos de IndexedDB en el navegador
- **Errores de cálculo**: Verificar que los tipos de cambio estén configurados correctamente

### Contacto
- **Issues**: Crear un issue en GitHub
- **Discusiones**: Usar la pestaña Discussions
- **Wiki**: Documentación adicional en el wiki del proyecto

## 🙏 Agradecimientos

- **React Team**: Por el framework increíble
- **Vite Team**: Por la herramienta de build rápida
- **Tailwind CSS**: Por el sistema de utilidades
- **Zustand**: Por el estado simple y efectivo
- **LocalForage**: Por la persistencia offline

---

**Desarrollado con ❤️ para simplificar el cálculo de costos de importación**
