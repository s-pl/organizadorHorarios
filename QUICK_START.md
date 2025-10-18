# 🚀 Guía de Inicio Rápido - Organizador de Horarios

## Instalación y Ejecución en 5 Minutos

### Paso 1: Instalar Dependencias

```bash
# Clonar o descargar el proyecto
cd organizadorHorarios

# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd frontend
npm install
cd ..
```

O usar el atajo:
```bash
npm run install:all
```

### Paso 2: Iniciar la Aplicación

#### Opción A: Modo Desarrollo (Recomendado)

**Terminal 1 - Backend (Puerto 3001):**
```bash
npm run dev
```

**Terminal 2 - Frontend (Puerto 5173):**
```bash
npm run dev:frontend
```

Abre tu navegador en: **http://localhost:5173**

#### Opción B: Modo Producción

```bash
# Construir frontend
npm run build:frontend

# Iniciar servidor completo
npm run dev
```

Abre tu navegador en: **http://localhost:3001**

### Paso 3: Usar el Sistema

1. **Dashboard**: Ve el resumen del sistema
2. **Asignaturas**: Añade materias y asigna profesores
3. **Profesores**: Configura docentes y su disponibilidad
4. **Grupos**: Crea grupos de estudiantes
5. **Aulas**: Define espacios físicos
6. **Generar**: Haz clic para crear el horario automáticamente
7. **Horarios**: Visualiza y exporta el resultado

## Datos de Ejemplo

El sistema viene con datos precargados en `db.json`:
- 3 Asignaturas
- 3 Profesores
- 2 Grupos
- 2 Aulas
- 6 Horas

Para probar con más datos, copia el archivo de ejemplo:
```bash
cp db.example.json db.json
```

## Verificación Rápida

### Backend Funcionando ✅
```bash
curl http://localhost:3001/api/estadisticas
```

Deberías ver un JSON con las estadísticas del sistema.

### Frontend Funcionando ✅
Abre http://localhost:5173 y verás el dashboard.

## Solución Rápida de Problemas

### ❌ Error: "Cannot find module"
```bash
npm install
cd frontend && npm install
```

### ❌ Error: "Port already in use"
Cambia el puerto en `server.js` (línea 12):
```javascript
const PORT = process.env.PORT || 3002; // Cambia a otro puerto
```

### ❌ Error: "db.json not found"
El archivo `db.json` debe estar en la raíz del proyecto. Créalo o copia el ejemplo:
```bash
cp db.example.json db.json
```

### ❌ Frontend no se conecta al backend
Verifica que ambos servidores estén corriendo y que el proxy esté configurado en `frontend/vite.config.js`.

## Comandos Útiles

```bash
# Ver logs del servidor
npm run dev

# Construir para producción
npm run build:frontend

# Limpiar y reinstalar
rm -rf node_modules frontend/node_modules
npm run install:all

# Generar horario por CLI (sin interfaz)
npm start
```

## Próximos Pasos

- 📖 Lee el **README.md** completo para información detallada
- 🎨 Personaliza los colores en `frontend/tailwind.config.js`
- 📊 Ajusta las penalizaciones de horario en `server.js`
- 🔧 Configura más profesores, aulas y asignaturas

## ¿Necesitas Ayuda?

1. Revisa el archivo **README.md**
2. Verifica la consola del navegador (F12)
3. Revisa los logs del servidor
4. Abre un issue en el repositorio

---

**¡Listo! Ya tienes tu sistema de horarios funcionando. 🎉**

Navega a la pestaña **"Generar"** y haz clic en el botón para crear tu primer horario optimizado.

**Desarrollado con ❤️ - Organizador de Horarios**