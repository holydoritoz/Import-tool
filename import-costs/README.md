# 🚢 Import Costs Tool

Una aplicación web moderna para gestionar y calcular costos de importación con soporte para múltiples monedas, reglas de markup y análisis de datos.

## ✨ Características

- **📁 Importación de Archivos CSV**: Carga y procesa archivos CSV con datos de importación
- **💱 Gestión de Tasas de Cambio**: Configura y mantiene tasas de cambio para diferentes monedas
- **⚙️ Reglas de Importación**: Define reglas de markup y precios mínimos por categoría
- **📊 Dashboard Interactivo**: Visualiza estadísticas y resúmenes de importaciones
- **📋 Tabla de Registros**: Gestiona y filtra todos los registros de importación
- **💾 Persistencia Local**: Los datos se guardan automáticamente en el navegador
- **🎨 UI Moderna**: Interfaz responsive construida con Tailwind CSS

## 🚀 Instalación

1. **Clona el repositorio:**
   ```bash
   git clone <repository-url>
   cd import-costs
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Abre tu navegador en:** `http://localhost:5173`

## 📋 Uso

### 1. Dashboard
- Visualiza estadísticas generales de importaciones
- Acceso rápido a las principales funcionalidades
- Resumen de categorías y proveedores

### 2. Importar Archivos
- Arrastra y suelta archivos CSV o haz clic para seleccionar
- Descarga la plantilla CSV para asegurar el formato correcto
- Los archivos se procesan automáticamente y se validan

### 3. Gestión de Registros
- Visualiza todos los registros en una tabla interactiva
- Filtra y ordena por cualquier columna
- Selecciona y elimina registros múltiples
- Búsqueda global en todos los campos

### 4. Tasas de Cambio
- Agrega, edita y elimina tasas de cambio
- Activa/desactiva tasas según sea necesario
- Soporte para múltiples monedas

### 5. Reglas de Importación
- Configura reglas de markup por categoría
- Establece precios mínimos
- Aplica automáticamente a los productos importados

## 📁 Formato del Archivo CSV

El archivo CSV debe tener las siguientes columnas:

```csv
productName,quantity,unitPrice,currency,category,supplier,importDate,notes
Producto Ejemplo,10,25.50,EUR,Electrónicos,Proveedor ABC,2024-01-15,Nota de ejemplo
```

### Campos Requeridos:
- **productName**: Nombre del producto
- **quantity**: Cantidad (número entero)
- **unitPrice**: Precio unitario (número decimal)
- **currency**: Moneda (código de 3 letras: USD, EUR, GBP, etc.)
- **category**: Categoría del producto
- **supplier**: Nombre del proveedor

### Campos Opcionales:
- **importDate**: Fecha de importación (formato: YYYY-MM-DD)
- **notes**: Notas adicionales

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **Tables**: TanStack React Table
- **Icons**: Emojis nativos
- **Storage**: LocalForage (persistencia local)

## 📱 Características Técnicas

- **Responsive Design**: Optimizado para móviles y desktop
- **Type Safety**: TypeScript completo para mayor robustez
- **Performance**: Lazy loading y optimizaciones de React
- **Accessibility**: Componentes accesibles y semánticos
- **Cross-browser**: Compatible con navegadores modernos

## 🔧 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción
- `npm run lint` - Ejecuta el linter de código

## 📊 Estructura del Proyecto

```
src/
├── components/          # Componentes de React
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── FileUpload.tsx  # Carga de archivos
│   ├── ImportTable.tsx # Tabla de registros
│   ├── ExchangeRates.tsx # Gestión de tasas
│   └── ImportRules.tsx # Reglas de importación
├── core/               # Lógica de negocio
│   ├── models/         # Tipos y interfaces
│   ├── services/       # Servicios (CSV processor)
│   └── store/          # Estado global (Zustand)
├── styles/             # Estilos globales
└── App.tsx            # Componente principal
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes alguna pregunta o problema:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

---

**¡Disfruta gestionando tus importaciones de manera eficiente! 🚢✨**
