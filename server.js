import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import solver from "javascript-lp-solver";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("frontend/dist"));

// Ruta del archivo de base de datos
const DB_PATH = path.join(__dirname, "db.json");

// ============================================================================
// UTILIDADES
// ============================================================================

/**
 * Lee el archivo db.json
 */
const leerDB = () => {
  try {
    const contenido = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(contenido);
  } catch (error) {
    console.error("Error al leer db.json:", error);
    return {
      asignaturas: [],
      profesores: [],
      grupos: [],
      aulas: [],
      horas: [0, 1, 2, 3, 4, 5],
    };
  }
};

/**
 * Guarda datos en db.json
 */
const guardarDB = (datos) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(datos, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error al guardar db.json:", error);
    return false;
  }
};

/**
 * Genera el nombre de una variable para el modelo LP
 */
const generarNombreVariable = (claseId, hora, aulaId) => {
  return `x__${claseId}__h${hora}__r${aulaId}`;
};

/**
 * Genera la lista de clases a partir de grupos y asignaturas
 */
const generarClases = (grupos, asignaturas) => {
  const clases = [];

  for (const grupo of grupos) {
    if (!grupo.asignaturas || grupo.asignaturas.length === 0) {
      continue;
    }

    for (const asignaturaId of grupo.asignaturas) {
      const asignatura = asignaturas.find((a) => a.id === asignaturaId);

      if (!asignatura) {
        continue;
      }

      clases.push({
        id: `${grupo.id}_${asignaturaId}`,
        grupoId: grupo.id,
        profesorId: asignatura.profesor,
        asignaturaNombre: asignatura.nombre,
        asignaturaId: asignatura.id,
      });
    }
  }

  return clases;
};

/**
 * Verifica si una asignación es válida
 */
const esAsignacionValida = (clase, hora, aula, profesor, grupo) => {
  // Verificar disponibilidad del profesor
  if (profesor.noDisponible && profesor.noDisponible.includes(hora)) {
    return false;
  }

  // Verificar capacidad del aula
  if (aula.capacidad < grupo.tamano) {
    return false;
  }

  return true;
};

/**
 * Genera el horario usando programación lineal
 */
const generarHorarioOptimizado = (db) => {
  const { asignaturas, profesores, grupos, aulas, horas } = db;

  // Generar clases
  const clases = generarClases(grupos, asignaturas);

  if (clases.length === 0) {
    throw new Error("No hay clases para organizar");
  }

  // Inicializar modelo
  const model = {
    optimize: "penalizacion",
    opType: "min",
    constraints: {},
    variables: {},
    ints: {},
  };

  // Crear variables binarias
  let contadorVariables = 0;
  for (const clase of clases) {
    const profesor = profesores.find((p) => p.id === clase.profesorId);
    const grupo = grupos.find((g) => g.id === clase.grupoId);

    if (!profesor || !grupo) continue;

    for (const hora of horas) {
      for (const aula of aulas) {
        if (!esAsignacionValida(clase, hora, aula, profesor, grupo)) {
          continue;
        }

        const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);
        const penalizacion = hora >= 3 ? 1 : 0;

        model.variables[nombreVariable] = {
          penalizacion: penalizacion,
        };
        model.ints[nombreVariable] = 1;
        contadorVariables++;
      }
    }
  }

  if (contadorVariables === 0) {
    throw new Error(
      "No se pudieron crear variables. El problema puede ser insoluble.",
    );
  }

  // Restricción 1: Cada clase exactamente una vez
  for (const clase of clases) {
    const nombreRestriccion = `clase__${clase.id}`;
    model.constraints[nombreRestriccion] = { equal: 1 };

    for (const hora of horas) {
      for (const aula of aulas) {
        const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);
        if (model.variables[nombreVariable]) {
          model.variables[nombreVariable][nombreRestriccion] = 1;
        }
      }
    }
  }

  // Restricción 2: Un aula solo puede tener una clase a la vez
  for (const hora of horas) {
    for (const aula of aulas) {
      const nombreRestriccion = `aula__h${hora}__${aula.id}`;
      model.constraints[nombreRestriccion] = { max: 1 };

      for (const clase of clases) {
        const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);
        if (model.variables[nombreVariable]) {
          model.variables[nombreVariable][nombreRestriccion] = 1;
        }
      }
    }
  }

  // Restricción 3: Un profesor no puede dar dos clases simultáneamente
  for (const profesor of profesores) {
    for (const hora of horas) {
      const nombreRestriccion = `prof__${profesor.id}__h${hora}`;
      model.constraints[nombreRestriccion] = { max: 1 };

      const clasesProfesor = clases.filter((c) => c.profesorId === profesor.id);
      for (const clase of clasesProfesor) {
        for (const aula of aulas) {
          const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);
          if (model.variables[nombreVariable]) {
            model.variables[nombreVariable][nombreRestriccion] = 1;
          }
        }
      }
    }
  }

  // Restricción 4: Un grupo no puede tener dos clases simultáneamente
  for (const grupo of grupos) {
    for (const hora of horas) {
      const nombreRestriccion = `grupo__${grupo.id}__h${hora}`;
      model.constraints[nombreRestriccion] = { max: 1 };

      const clasesGrupo = clases.filter((c) => c.grupoId === grupo.id);
      for (const clase of clasesGrupo) {
        for (const aula of aulas) {
          const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);
          if (model.variables[nombreVariable]) {
            model.variables[nombreVariable][nombreRestriccion] = 1;
          }
        }
      }
    }
  }

  // Resolver
  console.log("🔍 Resolviendo problema de optimización...");
  const results = solver.Solve(model);

  if (!results.feasible) {
    throw new Error("No se encontró una solución factible");
  }

  // Extraer horario
  const horario = [];
  for (const hora of horas) {
    const asignacionesHora = [];

    for (const clase of clases) {
      for (const aula of aulas) {
        const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);
        if (results[nombreVariable] === 1) {
          asignacionesHora.push({
            hora,
            grupoId: clase.grupoId,
            asignatura: clase.asignaturaNombre,
            aulaId: aula.id,
            claseId: clase.id,
          });
        }
      }
    }

    horario.push({
      hora,
      asignaciones: asignacionesHora,
    });
  }

  // Calcular estadísticas
  let clasesTotales = 0;
  let clasesManana = 0;
  let clasesTarde = 0;

  for (const { hora, asignaciones } of horario) {
    clasesTotales += asignaciones.length;
    if (hora < 3) {
      clasesManana += asignaciones.length;
    } else {
      clasesTarde += asignaciones.length;
    }
  }

  return {
    feasible: true,
    horario,
    estadisticas: {
      clasesTotales,
      clasesManana,
      clasesTarde,
      penalizacion: results.result || 0,
    },
  };
};

// ============================================================================
// ENDPOINTS
// ============================================================================

/**
 * GET /api/datos - Obtiene todos los datos
 */
app.get("/api/datos", (req, res) => {
  try {
    const db = leerDB();
    res.json(db);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/datos - Actualiza todos los datos
 */
app.put("/api/datos", (req, res) => {
  try {
    const exito = guardarDB(req.body);
    if (exito) {
      res.json({ success: true, message: "Datos actualizados correctamente" });
    } else {
      res.status(500).json({ error: "Error al guardar datos" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/estadisticas - Obtiene estadísticas del sistema
 */
app.get("/api/estadisticas", (req, res) => {
  try {
    const db = leerDB();
    const clases = generarClases(db.grupos, db.asignaturas);

    const stats = {
      asignaturas: db.asignaturas.length,
      profesores: db.profesores.length,
      grupos: db.grupos.length,
      aulas: db.aulas.length,
      horas: db.horas.length,
      totalClases: clases.length,
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/generar-horario - Genera un horario optimizado
 */
app.post("/api/generar-horario", (req, res) => {
  try {
    console.log("📅 Iniciando generación de horario...");
    const db = leerDB();
    const resultado = generarHorarioOptimizado(db);
    console.log("✅ Horario generado exitosamente");
    res.json(resultado);
  } catch (error) {
    console.error("❌ Error al generar horario:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/asignaturas - Crea una asignatura
 */
app.post("/api/asignaturas", (req, res) => {
  try {
    const db = leerDB();
    db.asignaturas.push(req.body);
    guardarDB(db);
    res.json({ success: true, data: req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/asignaturas/:id - Actualiza una asignatura
 */
app.put("/api/asignaturas/:id", (req, res) => {
  try {
    const db = leerDB();
    const index = db.asignaturas.findIndex((a) => a.id === req.params.id);
    if (index !== -1) {
      db.asignaturas[index] = { ...db.asignaturas[index], ...req.body };
      guardarDB(db);
      res.json({ success: true, data: db.asignaturas[index] });
    } else {
      res.status(404).json({ error: "Asignatura no encontrada" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/asignaturas/:id - Elimina una asignatura
 */
app.delete("/api/asignaturas/:id", (req, res) => {
  try {
    const db = leerDB();
    db.asignaturas = db.asignaturas.filter((a) => a.id !== req.params.id);
    guardarDB(db);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoints similares para profesores, grupos y aulas...
// (Se pueden expandar siguiendo el mismo patrón)

/**
 * Para producción con frontend build, descomentar y usar express.static arriba
 * En desarrollo, usar dos servidores: backend (3001) y frontend (5173)
 */

// ============================================================================
// SERVIDOR
// ============================================================================

app.listen(PORT, () => {
  console.log("");
  console.log("🎓 ═══════════════════════════════════════════════════════════");
  console.log("   ORGANIZADOR DE HORARIOS");
  console.log("   ═══════════════════════════════════════════════════════════");
  console.log(`   🌐 Servidor corriendo en: http://localhost:${PORT}`);
  console.log(`   📡 API disponible en: http://localhost:${PORT}/api`);
  console.log("   ═══════════════════════════════════════════════════════════");
  console.log("");
});
