import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("");
console.log("🔍 ═══════════════════════════════════════════════════════════");
console.log("   VERIFICACIÓN DEL ORGANIZADOR DE HORARIOS");
console.log("   ═══════════════════════════════════════════════════════════");
console.log("");

let errores = 0;
let advertencias = 0;

// ============================================================================
// VERIFICAR ARCHIVOS PRINCIPALES
// ============================================================================

console.log("📁 Verificando archivos principales...");

const archivosRequeridos = [
  "package.json",
  "server.js",
  "index.js",
  "db.json",
  "frontend/package.json",
  "frontend/src/App.jsx",
  "frontend/src/main.jsx",
  "frontend/vite.config.js",
  "frontend/tailwind.config.js",
];

archivosRequeridos.forEach((archivo) => {
  const ruta = path.join(__dirname, archivo);
  if (fs.existsSync(ruta)) {
    console.log(`   ✅ ${archivo}`);
  } else {
    console.log(`   ❌ ${archivo} - NO ENCONTRADO`);
    errores++;
  }
});

console.log("");

// ============================================================================
// VERIFICAR COMPONENTES FRONTEND
// ============================================================================

console.log("🎨 Verificando componentes React...");

const componentes = [
  "Dashboard.jsx",
  "GestionAsignaturas.jsx",
  "GestionProfesores.jsx",
  "GestionGrupos.jsx",
  "GestionAulas.jsx",
  "GeneradorHorarios.jsx",
  "VisualizadorHorarios.jsx",
];

componentes.forEach((componente) => {
  const ruta = path.join(
    __dirname,
    "frontend",
    "src",
    "components",
    componente,
  );
  if (fs.existsSync(ruta)) {
    console.log(`   ✅ ${componente}`);
  } else {
    console.log(`   ❌ ${componente} - NO ENCONTRADO`);
    errores++;
  }
});

console.log("");

// ============================================================================
// VERIFICAR COMPONENTES UI
// ============================================================================

console.log("🧩 Verificando componentes UI (Shadcn)...");

const componentesUI = ["button.jsx", "card.jsx", "tabs.jsx"];

componentesUI.forEach((componente) => {
  const ruta = path.join(
    __dirname,
    "frontend",
    "src",
    "components",
    "ui",
    componente,
  );
  if (fs.existsSync(ruta)) {
    console.log(`   ✅ ${componente}`);
  } else {
    console.log(`   ⚠️  ${componente} - NO ENCONTRADO`);
    advertencias++;
  }
});

console.log("");

// ============================================================================
// VERIFICAR NODE_MODULES
// ============================================================================

console.log("📦 Verificando dependencias...");

const nodeModulesBackend = path.join(__dirname, "node_modules");
const nodeModulesFrontend = path.join(__dirname, "frontend", "node_modules");

if (fs.existsSync(nodeModulesBackend)) {
  console.log("   ✅ Dependencias backend instaladas");
} else {
  console.log("   ❌ Dependencias backend NO instaladas");
  console.log("      Ejecuta: npm install");
  errores++;
}

if (fs.existsSync(nodeModulesFrontend)) {
  console.log("   ✅ Dependencias frontend instaladas");
} else {
  console.log("   ❌ Dependencias frontend NO instaladas");
  console.log("      Ejecuta: cd frontend && npm install");
  errores++;
}

console.log("");

// ============================================================================
// VERIFICAR DB.JSON
// ============================================================================

console.log("💾 Verificando base de datos...");

try {
  const dbPath = path.join(__dirname, "db.json");
  const dbContent = fs.readFileSync(dbPath, "utf8");
  const db = JSON.parse(dbContent);

  const camposRequeridos = [
    "asignaturas",
    "profesores",
    "grupos",
    "aulas",
    "horas",
  ];
  let dbValida = true;

  camposRequeridos.forEach((campo) => {
    if (!db[campo]) {
      console.log(`   ❌ Campo "${campo}" faltante en db.json`);
      dbValida = false;
      errores++;
    } else if (!Array.isArray(db[campo])) {
      console.log(`   ❌ Campo "${campo}" debe ser un array`);
      dbValida = false;
      errores++;
    }
  });

  if (dbValida) {
    console.log("   ✅ db.json válido");
    console.log(`      - Asignaturas: ${db.asignaturas.length}`);
    console.log(`      - Profesores: ${db.profesores.length}`);
    console.log(`      - Grupos: ${db.grupos.length}`);
    console.log(`      - Aulas: ${db.aulas.length}`);
    console.log(`      - Horas: ${db.horas.length}`);

    // Verificar que hay datos mínimos
    if (db.asignaturas.length === 0) {
      console.log("   ⚠️  No hay asignaturas configuradas");
      advertencias++;
    }
    if (db.profesores.length === 0) {
      console.log("   ⚠️  No hay profesores configurados");
      advertencias++;
    }
    if (db.grupos.length === 0) {
      console.log("   ⚠️  No hay grupos configurados");
      advertencias++;
    }
    if (db.aulas.length === 0) {
      console.log("   ⚠️  No hay aulas configuradas");
      advertencias++;
    }
  }
} catch (error) {
  console.log("   ❌ Error al leer db.json:", error.message);
  errores++;
}

console.log("");

// ============================================================================
// VERIFICAR DOCUMENTACIÓN
// ============================================================================

console.log("📚 Verificando documentación...");

const documentos = [
  "README.md",
  "QUICK_START.md",
  "ARCHITECTURE.md",
  "INSTRUCCIONES.md",
  "RESUMEN.md",
];

documentos.forEach((doc) => {
  const ruta = path.join(__dirname, doc);
  if (fs.existsSync(ruta)) {
    console.log(`   ✅ ${doc}`);
  } else {
    console.log(`   ⚠️  ${doc} - NO ENCONTRADO`);
    advertencias++;
  }
});

console.log("");

// ============================================================================
// VERIFICAR VERSIONES
// ============================================================================

console.log("🔢 Verificando versiones...");

try {
  const packagePath = path.join(__dirname, "package.json");
  const packageContent = fs.readFileSync(packagePath, "utf8");
  const pkg = JSON.parse(packageContent);

  if (pkg.type === "module") {
    console.log("   ✅ ES Modules habilitado");
  } else {
    console.log("   ❌ ES Modules NO habilitado");
    errores++;
  }

  if (pkg.dependencies) {
    console.log("   ✅ Dependencias declaradas:");
    Object.keys(pkg.dependencies).forEach((dep) => {
      console.log(`      - ${dep}: ${pkg.dependencies[dep]}`);
    });
  }
} catch (error) {
  console.log("   ❌ Error al leer package.json:", error.message);
  errores++;
}

console.log("");

// ============================================================================
// RESUMEN
// ============================================================================

console.log("═══════════════════════════════════════════════════════════");
console.log("   RESUMEN DE VERIFICACIÓN");
console.log("═══════════════════════════════════════════════════════════");
console.log("");

if (errores === 0 && advertencias === 0) {
  console.log("✅ ¡Todo está correcto!");
  console.log("");
  console.log("🚀 Para iniciar el sistema:");
  console.log("");
  console.log("   Terminal 1:  npm run dev");
  console.log("   Terminal 2:  npm run dev:frontend");
  console.log("");
  console.log("   Luego abre: http://localhost:5173");
  console.log("");
} else {
  if (errores > 0) {
    console.log(`❌ Se encontraron ${errores} error(es) crítico(s)`);
  }
  if (advertencias > 0) {
    console.log(`⚠️  Se encontraron ${advertencias} advertencia(s)`);
  }
  console.log("");
  console.log("Por favor, corrige los errores antes de continuar.");
  console.log("");
}

console.log("═══════════════════════════════════════════════════════════");
console.log("");

process.exit(errores > 0 ? 1 : 0);
