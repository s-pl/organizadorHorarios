# 📋 INSTRUCCIONES DE USO - Organizador de Horarios

## 🚀 Inicio Rápido

### ✅ Paso 1: Instalar Dependencias

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd frontend
npm install
cd ..
```

### ✅ Paso 2: Iniciar el Backend

En una terminal, ejecuta:

```bash
npm run dev
```

Verás este mensaje:
```
🎓 ═══════════════════════════════════════════════════════════
   SISTEMA DE HORARIOS - EL RINCÓN
   ═══════════════════════════════════════════════════════════
   🌐 Servidor corriendo en: http://localhost:3001
   📡 API disponible en: http://localhost:3001/api
   ═══════════════════════════════════════════════════════════
```

✅ **¡El backend está corriendo!** No cierres esta terminal.

### ✅ Paso 3: Iniciar el Frontend

Abre **OTRA TERMINAL** (nueva ventana) en la misma carpeta y ejecuta:

```bash
npm run dev:frontend
```

Verás algo como:
```
  VITE v7.1.10  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### ✅ Paso 4: Abrir en el Navegador

Abre tu navegador en: **http://localhost:5173**

¡Listo! Deberías ver el dashboard del sistema.

---

## 📖 Cómo Usar el Sistema

### 1. Dashboard (Vista Principal)

Al abrir la aplicación verás:
- **Estadísticas**: Número de asignaturas, profesores, grupos, aulas, etc.
- **Acciones rápidas**: Botones para navegar
- **Guía de uso**: Pasos para generar un horario

### 2. Configurar Asignaturas

1. Haz clic en la pestaña **"Asignaturas"**
2. Clic en **"Nueva Asignatura"**
3. Completa:
   - **ID**: Código único (ej: MAT101)
   - **Nombre**: Nombre de la materia (ej: Matemáticas)
   - **Profesor**: Selecciona de la lista
4. Clic en **"Guardar Asignatura"**

### 3. Configurar Profesores

1. Haz clic en la pestaña **"Profesores"**
2. Clic en **"Nuevo Profesor"**
3. Completa:
   - **ID**: Código único (ej: PROF001)
   - **Nombre**: Nombre completo
   - **Horas NO Disponibles**: Haz clic en las horas donde NO puede dar clases
     - Verde = Disponible
     - Rojo = No disponible
4. Clic en **"Guardar Profesor"**

**Ejemplo de Horas:**
- Hora 0, 1, 2 = Mañana
- Hora 3, 4, 5 = Tarde

### 4. Configurar Grupos

1. Haz clic en la pestaña **"Grupos"**
2. Clic en **"Nuevo Grupo"**
3. Completa:
   - **ID del Grupo**: Nombre del grupo (ej: 2A, 3B)
   - **Tamaño del Grupo**: Número de alumnos (ej: 30)
   - **Asignaturas**: Selecciona las materias que cursará este grupo
     - Haz clic en cada asignatura para seleccionarla
     - Se pondrán azules las seleccionadas
4. Clic en **"Guardar Grupo"**

### 5. Configurar Aulas

1. Haz clic en la pestaña **"Aulas"**
2. Clic en **"Nueva Aula"**
3. Completa:
   - **ID del Aula**: Código del aula (ej: A101, LAB1)
   - **Capacidad**: Número máximo de estudiantes (ej: 35)
4. Clic en **"Guardar Aula"**

**⚠️ Importante**: La capacidad del aula debe ser mayor o igual al tamaño del grupo más grande.

### 6. Generar Horario Automáticamente

Una vez configurado todo:

1. Haz clic en la pestaña **"Generar"**
2. Verás el panel con el botón **"Generar Horario"**
3. Haz clic en el botón
4. Observa el progreso en tiempo real:
   - Barra de progreso 0-100%
   - Logs de cada paso del proceso
   - Mensajes de estado
5. Al finalizar verás:
   - ✅ **¡Horario generado exitosamente!**
   - Estadísticas del horario
   - Botones para exportar

### 7. Visualizar el Horario

1. Haz clic en la pestaña **"Horarios"**
2. Verás el horario en formato tabla:
   - **Columnas**: Grupos (2A, 2B, etc.)
   - **Filas**: Horas (0-5)
   - **Celdas**: Asignatura y Aula asignada

**Filtros disponibles:**
- Haz clic en un grupo para ver solo sus clases
- Clic en "Limpiar filtro" para ver todo

**Vistas:**
- **Tabla completa**: Todos los grupos y horas
- **Cards por grupo**: Vista individual de cada grupo abajo

### 8. Exportar Horario

En la pestaña **"Horarios"** puedes:

**Exportar a JSON:**
- Clic en botón **"JSON"**
- Se descarga un archivo `.json` con todos los datos

**Imprimir:**
- Clic en botón **"Imprimir"**
- Se abre la ventana de impresión del navegador
- Puedes guardar como PDF desde ahí

**Exportar a CSV** (desde pestaña "Generar"):
- Después de generar, clic en **"Exportar CSV"**
- Se descarga un archivo `.csv` compatible con Excel

---

## 🔧 Editar o Eliminar Datos

### Editar

1. En cualquier pestaña de gestión, haz clic en el botón **✏️ Editar**
2. Modifica los campos que necesites
3. Clic en **💾 Guardar**
4. O clic en **✖️** para cancelar

### Eliminar

1. Haz clic en el botón **🗑️ Eliminar**
2. Confirma la eliminación en el mensaje
3. El elemento se eliminará permanentemente

---

## 💡 Consejos y Buenas Prácticas

### Para Generar un Buen Horario:

1. **Asegúrate de tener suficientes aulas**
   - Número de aulas ≥ Número de grupos

2. **Verifica la disponibilidad de profesores**
   - Si un profesor no está disponible en muchas horas, puede haber conflictos

3. **Capacidad de aulas adecuada**
   - Cada aula debe poder albergar al grupo más grande

4. **Distribución equilibrada**
   - No asignes todas las asignaturas a un solo profesor

### Si el horario NO se genera:

El sistema te mostrará un error. Posibles causas:

❌ **"No se encontró una solución factible"**
- Necesitas más aulas
- Los profesores tienen muchas horas no disponibles
- Las aulas son muy pequeñas para los grupos

**Solución:**
- Añade más aulas
- Reduce las horas no disponibles de profesores
- Aumenta la capacidad de las aulas
- Reduce el número de asignaturas por grupo

---

## 📊 Ejemplo Completo

### Escenario: Instituto con 2 grupos de 30 alumnos

**1. Crear 3 profesores:**
- PROF001 - Carlos García (No disponible: hora 5)
- PROF002 - María López (No disponible: ninguna)
- PROF003 - Juan Pérez (No disponible: hora 0)

**2. Crear 3 asignaturas:**
- MAT101 - Matemáticas (Profesor: PROF001)
- FIS102 - Física (Profesor: PROF002)
- HIST103 - Historia (Profesor: PROF003)

**3. Crear 2 grupos:**
- Grupo 2A - 30 alumnos - Asignaturas: MAT101, FIS102, HIST103
- Grupo 2B - 28 alumnos - Asignaturas: MAT101, FIS102, HIST103

**4. Crear 2 aulas:**
- A101 - Capacidad: 35
- A102 - Capacidad: 32

**5. Generar horario:**
- Total de clases: 6 (2 grupos × 3 asignaturas)
- El algoritmo asignará automáticamente sin conflictos
- Preferirá horarios de mañana (horas 0, 1, 2)

---

## 🆘 Solución de Problemas

### El backend no inicia

**Error:** `Cannot find module...`
```bash
npm install
```

**Error:** `Port 3001 already in use`
- Cierra cualquier programa usando el puerto 3001
- O cambia el puerto en `server.js` línea 12

### El frontend no se conecta

**Verificar:**
1. Backend está corriendo en http://localhost:3001
2. Frontend está corriendo en http://localhost:5173
3. No hay errores en la consola del navegador (F12)

### Los datos no se guardan

Los datos se guardan en el archivo `db.json` en la raíz del proyecto.
Si el archivo se borra o corrompe, el sistema creará uno nuevo vacío.

### El horario tiene conflictos

El algoritmo **garantiza** que no habrá conflictos si:
- Los datos están bien configurados
- Hay suficientes recursos (aulas, horas)
- Las restricciones son factibles

Si ves un conflicto, por favor verifica la configuración.

---

## 📁 Archivos Importantes

- `db.json` - Base de datos con todos tus datos
- `db.example.json` - Ejemplo con más datos para probar
- `README.md` - Documentación técnica completa
- `ARCHITECTURE.md` - Detalles de cómo funciona el sistema

---

## 🎯 Flujo Completo Recomendado

```
1. Abrir 2 terminales
   ├── Terminal 1: npm run dev (backend)
   └── Terminal 2: npm run dev:frontend (frontend)

2. Abrir navegador: http://localhost:5173

3. Configurar datos:
   ├── Profesores (con disponibilidad)
   ├── Asignaturas (asignar profesor)
   ├── Grupos (seleccionar asignaturas)
   └── Aulas (capacidad adecuada)

4. Ir a pestaña "Generar"

5. Clic en "Generar Horario"

6. Ver resultado en pestaña "Horarios"

7. Exportar si es necesario
```

---

## 📞 Soporte

Si tienes problemas:

1. Revisa esta guía completa
2. Verifica los logs en las terminales
3. Abre la consola del navegador (F12) para ver errores
4. Revisa el archivo `README.md` para más detalles técnicos
Para soporte, abre un issue en el repositorio o contacta al equipo de desarrollo.

---

**¡Éxito con la generación de horarios! 🎉**

**Desarrollado con ❤️ - Organizador de Horarios**

El sistema está diseñado para ser intuitivo. Si sigues estos pasos, tendrás tu horario optimizado en minutos.