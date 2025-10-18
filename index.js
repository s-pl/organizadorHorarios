import fs from "fs";
import solver from "javascript-lp-solver";

// ============================================================================
// CONSTANTES Y CONFIGURACIÓN
// ============================================================================

const DB_PATH = "./db.json";
const PENALTY_AFTERNOON = 1; // Penalización por clases en horas de tarde (≥3)
const PENALTY_NONE = 0;

// ============================================================================
// UTILIDADES
// ============================================================================

/**
 * Genera el nombre de una variable para el modelo LP
 * @param {string} claseId - ID de la clase
 * @param {number} hora - Hora del día
 * @param {string} aulaId - ID del aula
 * @returns {string} Nombre de la variable
 */
const generarNombreVariable = (claseId, hora, aulaId) => {
  return `x__${claseId}__h${hora}__r${aulaId}`;
};

/**
 * Carga y valida los datos desde el archivo JSON
 * @param {string} path - Ruta al archivo JSON
 * @returns {Object} Datos validados
 */
const cargarDatos = (path) => {
  try {
    const contenido = fs.readFileSync(path, "utf8");
    const datos = JSON.parse(contenido);

    // Validar estructura básica
    const camposRequeridos = [
      "asignaturas",
      "profesores",
      "grupos",
      "aulas",
      "horas",
    ];
    for (const campo of camposRequeridos) {
      if (!datos[campo]) {
        throw new Error(`Campo requerido faltante: ${campo}`);
      }
    }

    // Validar que haya datos
    if (datos.asignaturas.length === 0) throw new Error("No hay asignaturas");
    if (datos.profesores.length === 0) throw new Error("No hay profesores");
    if (datos.grupos.length === 0) throw new Error("No hay grupos");
    if (datos.aulas.length === 0) throw new Error("No hay aulas");
    if (datos.horas.length === 0) throw new Error("No hay horas");

    return datos;
  } catch (error) {
    console.error(`❌ Error al cargar datos: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Genera la lista completa de clases a partir de grupos y asignaturas
 * @param {Array} grupos - Lista de grupos
 * @param {Array} asignaturas - Lista de asignaturas
 * @returns {Array} Lista de clases
 */
const generarClases = (grupos, asignaturas) => {
  const clases = [];

  for (const grupo of grupos) {
    if (!grupo.asignaturas || grupo.asignaturas.length === 0) {
      console.warn(`⚠️  Grupo ${grupo.id} no tiene asignaturas asignadas`);
      continue;
    }

    for (const asignaturaId of grupo.asignaturas) {
      const asignatura = asignaturas.find((a) => a.id === asignaturaId);

      if (!asignatura) {
        console.warn(
          `⚠️  Asignatura ${asignaturaId} no encontrada para grupo ${grupo.id}`,
        );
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

  console.log(`📚 Total de clases generadas: ${clases.length}`);
  return clases;
};

// ============================================================================
// CONSTRUCCIÓN DEL MODELO
// ============================================================================

/**
 * Inicializa el modelo de programación lineal
 * @returns {Object} Modelo inicializado
 */
const inicializarModelo = () => {
  return {
    optimize: "penalizacion",
    opType: "min",
    constraints: {},
    variables: {},
    ints: {},
  };
};

/**
 * Verifica si una asignación es válida
 * @param {Object} clase - Clase a asignar
 * @param {number} hora - Hora de la asignación
 * @param {Object} aula - Aula para la asignación
 * @param {Object} profesor - Profesor de la clase
 * @param {Object} grupo - Grupo de estudiantes
 * @returns {boolean} True si la asignación es válida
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
 * Crea las variables binarias para el modelo
 * @param {Object} model - Modelo LP
 * @param {Array} clases - Lista de clases
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 * @param {Array} profesores - Lista de profesores
 * @param {Array} grupos - Lista de grupos
 * @returns {number} Número de variables creadas
 */
const crearVariables = (model, clases, horas, aulas, profesores, grupos) => {
  let contadorVariables = 0;

  for (const clase of clases) {
    const profesor = profesores.find((p) => p.id === clase.profesorId);
    const grupo = grupos.find((g) => g.id === clase.grupoId);

    if (!profesor) {
      console.warn(`⚠️  Profesor ${clase.profesorId} no encontrado`);
      continue;
    }

    if (!grupo) {
      console.warn(`⚠️  Grupo ${clase.grupoId} no encontrado`);
      continue;
    }

    for (const hora of horas) {
      for (const aula of aulas) {
        if (!esAsignacionValida(clase, hora, aula, profesor, grupo)) {
          continue;
        }

        const nombreVariable = generarNombreVariable(clase.id, hora, aula.id);

        // Asignar penalización por horario de tarde
        const penalizacion = hora >= 3 ? PENALTY_AFTERNOON : PENALTY_NONE;

        model.variables[nombreVariable] = {
          penalizacion: penalizacion,
        };
        model.ints[nombreVariable] = 1;
        contadorVariables++;
      }
    }
  }

  console.log(`🔢 Variables creadas: ${contadorVariables}`);
  return contadorVariables;
};

/**
 * Añade restricción: cada clase debe asignarse exactamente una vez
 * @param {Object} model - Modelo LP
 * @param {Array} clases - Lista de clases
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 */
const agregarRestriccionClaseUnica = (model, clases, horas, aulas) => {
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
};

/**
 * Añade restricción: un aula solo puede tener una clase a la vez
 * @param {Object} model - Modelo LP
 * @param {Array} clases - Lista de clases
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 */
const agregarRestriccionAulaUnica = (model, clases, horas, aulas) => {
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
};

/**
 * Añade restricción: un profesor no puede dar dos clases simultáneamente
 * @param {Object} model - Modelo LP
 * @param {Array} clases - Lista de clases
 * @param {Array} profesores - Lista de profesores
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 */
const agregarRestriccionProfesorUnico = (
  model,
  clases,
  profesores,
  horas,
  aulas,
) => {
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
};

/**
 * Añade restricción: un grupo no puede tener dos clases simultáneamente
 * @param {Object} model - Modelo LP
 * @param {Array} clases - Lista de clases
 * @param {Array} grupos - Lista de grupos
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 */
const agregarRestriccionGrupoUnico = (model, clases, grupos, horas, aulas) => {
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
};

/**
 * Construye todas las restricciones del modelo
 * @param {Object} model - Modelo LP
 * @param {Array} clases - Lista de clases
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 * @param {Array} profesores - Lista de profesores
 * @param {Array} grupos - Lista de grupos
 */
const construirRestricciones = (
  model,
  clases,
  horas,
  aulas,
  profesores,
  grupos,
) => {
  console.log("🔧 Construyendo restricciones...");

  agregarRestriccionClaseUnica(model, clases, horas, aulas);
  agregarRestriccionAulaUnica(model, clases, horas, aulas);
  agregarRestriccionProfesorUnico(model, clases, profesores, horas, aulas);
  agregarRestriccionGrupoUnico(model, clases, grupos, horas, aulas);

  const numRestricciones = Object.keys(model.constraints).length;
  console.log(`✅ Restricciones creadas: ${numRestricciones}`);
};

// ============================================================================
// VISUALIZACIÓN DE RESULTADOS
// ============================================================================

/**
 * Extrae el horario de los resultados del solver
 * @param {Object} results - Resultados del solver
 * @param {Array} clases - Lista de clases
 * @param {Array} horas - Lista de horas
 * @param {Array} aulas - Lista de aulas
 * @returns {Array} Horario organizado
 */
const extraerHorario = (results, clases, horas, aulas) => {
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

  return horario;
};

/**
 * Muestra el horario en formato tabla
 * @param {Array} horario - Horario organizado
 * @param {Array} grupos - Lista de grupos
 */
const mostrarHorarioTabla = (horario, grupos) => {
  console.log("\n" + "=".repeat(80));
  console.log("📅 HORARIO GENERADO");
  console.log("=".repeat(80) + "\n");

  for (const { hora, asignaciones } of horario) {
    console.log(`⏰ Hora ${hora}:`);
    console.log("-".repeat(80));

    for (const grupo of grupos) {
      const asignacion = asignaciones.find((a) => a.grupoId === grupo.id);

      if (asignacion) {
        const info = `${asignacion.asignatura}`.padEnd(20);
        const aula = `(Aula: ${asignacion.aulaId})`.padEnd(12);
        console.log(`   ${grupo.id}: ${info} ${aula}`);
      } else {
        console.log(`   ${grupo.id}: ${"—".padEnd(20)} ${"".padEnd(12)}`);
      }
    }
    console.log();
  }

  console.log("=".repeat(80) + "\n");
};

/**
 * Muestra estadísticas del horario generado
 * @param {Array} horario - Horario organizado
 * @param {Object} results - Resultados del solver
 */
const mostrarEstadisticas = (horario, results) => {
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

  console.log("📊 ESTADÍSTICAS:");
  console.log(`   • Total de clases: ${clasesTotales}`);
  console.log(`   • Clases en la mañana (horas 0-2): ${clasesManana}`);
  console.log(`   • Clases en la tarde (horas 3+): ${clasesTarde}`);
  console.log(`   • Penalización total: ${results.result || 0}`);
  console.log();
};

// ============================================================================
// FUNCIÓN PRINCIPAL
// ============================================================================

/**
 * Función principal que ejecuta el generador de horarios
 */
const main = () => {
  console.log("\n🎓 GENERADOR DE HORARIOS - EL RINCÓN\n");

  // 1. Cargar datos
  console.log("📁 Cargando datos...");
  const db = cargarDatos(DB_PATH);
  const { asignaturas, profesores, grupos, aulas, horas } = db;
  console.log("✅ Datos cargados correctamente\n");

  // 2. Generar clases
  console.log("🔄 Generando clases...");
  const clases = generarClases(grupos, asignaturas);

  if (clases.length === 0) {
    console.error("❌ No se pudieron generar clases. Verifica los datos.");
    process.exit(1);
  }
  console.log();

  // 3. Construir modelo
  console.log("🏗️  Construyendo modelo de optimización...");
  const model = inicializarModelo();

  const numVariables = crearVariables(
    model,
    clases,
    horas,
    aulas,
    profesores,
    grupos,
  );
  if (numVariables === 0) {
    console.error(
      "❌ No se pudieron crear variables. El problema puede ser insoluble.",
    );
    process.exit(1);
  }

  construirRestricciones(model, clases, horas, aulas, profesores, grupos);
  console.log();

  // 4. Resolver
  console.log("🔍 Resolviendo problema de optimización...");
  const results = solver.Solve(model);
  console.log();

  // 5. Mostrar resultados
  if (results.feasible) {
    console.log("✅ ¡Solución encontrada!\n");

    const horario = extraerHorario(results, clases, horas, aulas);
    mostrarHorarioTabla(horario, grupos);
    mostrarEstadisticas(horario, results);

    console.log("✨ Proceso completado exitosamente\n");
  } else {
    console.error("❌ No se encontró una solución factible.");
    console.error("   Posibles causas:");
    console.error("   • No hay suficientes aulas disponibles");
    console.error("   • Conflictos de disponibilidad de profesores");
    console.error("   • Capacidad de aulas insuficiente");
    console.error("\n   Intenta ajustar los datos en db.json\n");
    process.exit(1);
  }
};

// ============================================================================
// EJECUCIÓN
// ============================================================================

// Ejecutar el programa
main();
