# 🎓 Organizador de Horarios

Sistema completo de gestión y generación automática de horarios escolares con optimización mediante programación lineal.

![React](https://img.shields.io/badge/React-18.3-blue)
![Vite](https://img.shields.io/badge/Vite-6.0-purple)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 📋 Características

- ✨ **Generación Automática**: Algoritmo de optimización para crear horarios sin conflictos
- 🎨 **Interfaz Moderna**: UI construida con React, Vite y Shadcn UI
- 📊 **Gestión Completa**: CRUD para asignaturas, profesores, grupos y aulas
- 🔄 **Optimización Inteligente**: Preferencia por horarios de mañana y respeto a restricciones
- 📱 **Responsive**: Diseño adaptable a todos los dispositivos
- 📈 **Estadísticas**: Visualización de métricas del horario generado
- 💾 **Exportación**: Descarga horarios en CSV y JSON
- 🖨️ **Impresión**: Formato optimizado para impresión

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18 o superior
- npm o yarn

### Instalación

1. **Clonar el repositorio**
```bash
git clone <url-del-repositorio>
cd organizadorHorarios
```

2. **Instalar dependencias**
```bash
# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd frontend
npm install
cd ..
```

O usar el comando combinado:
```bash
npm run install:all
```

### Desarrollo

#### Opción 1: Frontend y Backend por separado

**Terminal 1 - Backend:**
```bash
npm run dev
```
El servidor backend correrá en `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
```
El frontend correrá en `http://localhost:5173`

#### Opción 2: Modo Producción

```bash
# Construir frontend
npm run build:frontend

# Iniciar servidor (sirve frontend y API)
npm run dev
```
Accede a `http://localhost:3001`

## 📁 Estructura del Proyecto

```
organizadorHorarios/
├── frontend/                 # Aplicación React
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   │   ├── ui/         # Componentes Shadcn UI
│   │   │   ├── Dashboard.jsx
│   │   │   ├── GestionAsignaturas.jsx
│   │   │   ├── GestionProfesores.jsx
│   │   │   ├── GestionGrupos.jsx
│   │   │   ├── GestionAulas.jsx
│   │   │   ├── GeneradorHorarios.jsx
│   │   │   └── VisualizadorHorarios.jsx
│   │   ├── lib/            # Utilidades
│   │   ├── App.jsx         # Componente principal
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Estilos globales
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── db.json                  # Base de datos JSON
├── index.js                 # Script de generación CLI
├── server.js                # Servidor Express + API
├── package.json
└── README.md
```

## 🎯 Uso del Sistema

### 1. Dashboard
- Vista general con estadísticas del sistema
- Acceso rápido a todas las funciones
- Estado del sistema en tiempo real

### 2. Gestión de Asignaturas
- Crear, editar y eliminar asignaturas
- Asignar profesor responsable
- Ver lista completa de materias

### 3. Gestión de Profesores
- Administrar docentes del instituto
- Configurar disponibilidad horaria
- Marcar horas no disponibles

### 4. Gestión de Grupos
- Crear grupos de estudiantes
- Definir tamaño del grupo
- Asignar asignaturas al grupo

### 5. Gestión de Aulas
- Administrar espacios físicos
- Configurar capacidad máxima
- Control de disponibilidad

### 6. Generador de Horarios
- Generación automática con un clic
- Visualización del progreso en tiempo real
- Registro de actividad del proceso
- Estadísticas del resultado

### 7. Visualizador de Horarios
- Vista de tabla completa
- Filtrado por grupo
- Vista individual por grupo
- Exportación a CSV/JSON
- Impresión optimizada

## 🔧 Algoritmo de Optimización

El sistema utiliza **Programación Lineal** para generar horarios óptimos:

### Variables
- Variables binarias `x[clase][hora][aula]` que indican si una clase se asigna en una hora específica en un aula determinada

### Función Objetivo
```
Minimizar: Σ penalización[hora] * x[clase][hora][aula]
```
Donde la penalización es mayor para horas de tarde (≥3)

### Restricciones

1. **Cada clase exactamente una vez**
   ```
   Σ x[clase][h][r] = 1  ∀ clase
   ```

2. **Un aula no puede tener dos clases simultáneas**
   ```
   Σ x[c][hora][aula] ≤ 1  ∀ hora, aula
   ```

3. **Un profesor no puede dar dos clases simultáneas**
   ```
   Σ x[clase_profesor][hora][r] ≤ 1  ∀ profesor, hora
   ```

4. **Un grupo no puede tener dos clases simultáneas**
   ```
   Σ x[clase_grupo][hora][r] ≤ 1  ∀ grupo, hora
   ```

5. **Disponibilidad de profesores**
   - No se crean variables para horas donde el profesor no está disponible

6. **Capacidad de aulas**
   - No se crean variables para aulas con capacidad menor al tamaño del grupo

## 🌐 API Endpoints

### Datos
- `GET /api/datos` - Obtener todos los datos
- `PUT /api/datos` - Actualizar todos los datos
- `GET /api/estadisticas` - Obtener estadísticas

### Generación
- `POST /api/generar-horario` - Generar horario optimizado

### CRUD (expandible)
- `POST /api/asignaturas` - Crear asignatura
- `PUT /api/asignaturas/:id` - Actualizar asignatura
- `DELETE /api/asignaturas/:id` - Eliminar asignatura

## 📊 Formato de Datos (db.json)

```json
{
  "asignaturas": [
    {
      "id": "MAT101",
      "nombre": "Matemáticas",
      "profesor": "PROF001"
    }
  ],
  "profesores": [
    {
      "id": "PROF001",
      "nombre": "Juan Pérez",
      "noDisponible": [0, 5]
    }
  ],
  "grupos": [
    {
      "id": "2A",
      "tamano": 30,
      "asignaturas": ["MAT101", "FIS102"]
    }
  ],
  "aulas": [
    {
      "id": "A101",
      "capacidad": 35
    }
  ],
  "horas": [0, 1, 2, 3, 4, 5]
}
```

## 🎨 Tecnologías Utilizadas

### Frontend
- **React 18** - Framework UI
- **Vite** - Build tool y dev server
- **Tailwind CSS** - Estilos utility-first
- **Shadcn UI** - Componentes accesibles
- **Lucide React** - Iconos

### Backend
- **Node.js** - Runtime
- **Express** - Framework web
- **javascript-lp-solver** - Solver de programación lineal
- **CORS** - Middleware de seguridad

## 📦 Scripts Disponibles

```bash
# Desarrollo
npm run dev                 # Iniciar servidor backend
npm run dev:frontend        # Iniciar frontend en desarrollo

# Instalación
npm run install:all         # Instalar todas las dependencias

# Construcción
npm run build:frontend      # Construir frontend para producción

# Producción
npm run prod                # Construir y servir aplicación completa

# CLI (generación sin interfaz)
npm start                   # Ejecutar generador CLI
```

## 🔐 Configuración

### Variables de Entorno (opcional)

```env
PORT=3001                   # Puerto del servidor
NODE_ENV=development        # Entorno
```

### Configuración de Horas

Edita `db.json` para cambiar las franjas horarias:
```json
{
  "horas": [0, 1, 2, 3, 4, 5, 6, 7]
}
```

### Penalización por Horario

Modifica en `index.js` o `server.js`:
```javascript
const PENALTY_AFTERNOON = 1; // Horas >= 3
const PENALTY_NONE = 0;      // Horas < 3
```

## 🚨 Solución de Problemas

### El horario no se genera

**Posibles causas:**
1. No hay suficientes aulas disponibles
2. Conflictos de disponibilidad de profesores
3. Capacidad de aulas insuficiente
4. Más clases que franjas horarias disponibles

**Solución:**
- Añade más aulas
- Revisa la disponibilidad de profesores
- Aumenta la capacidad de las aulas
- Ajusta la distribución de asignaturas

### Error al conectar con el backend

**Solución:**
1. Verifica que el servidor backend esté corriendo
2. Comprueba que el puerto 3001 esté disponible
3. Revisa la configuración del proxy en `vite.config.js`

### Cambios no se reflejan

**Solución:**
1. Recarga la página con Ctrl+F5 (hard reload)
2. Limpia el caché del navegador
3. Reinicia el servidor de desarrollo

## 📈 Mejoras Futuras

- [ ] Autenticación y autorización
- [ ] Base de datos persistente (PostgreSQL/MongoDB)
- [ ] Exportación a PDF
- [ ] Notificaciones por email
- [ ] Historial de horarios
- [ ] Comparación de horarios
- [ ] API REST completa
- [ ] Tests unitarios e integración
- [ ] Docker containerization
- [ ] Deploy automático (CI/CD)

## 👥 Escalabilidad para +1000 Alumnos

El sistema está diseñado para manejar centros educativos grandes:

- ✅ Optimización de consultas
- ✅ Paginación en listas largas
- ✅ Carga lazy de componentes
- ✅ Filtrado eficiente
- ✅ Algoritmo optimizado O(n log n)
- ✅ Respuestas cacheadas

### Recomendaciones para grandes volúmenes:

1. **Base de datos**: Migrar de JSON a PostgreSQL/MongoDB
2. **Cache**: Implementar Redis para resultados frecuentes
3. **Workers**: Usar workers para generación de horarios
4. **CDN**: Servir assets estáticos desde CDN
5. **Load Balancer**: Para múltiples instancias

## 📝 Licencia

MIT License - Ver archivo LICENSE para más detalles

## 📞 Soporte

Para soporte, abre un issue en el repositorio o contacta al equipo de desarrollo.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

**Desarrollado con ❤️ - Organizador de Horarios**
