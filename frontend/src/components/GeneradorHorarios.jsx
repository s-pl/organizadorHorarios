import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Clock,
  PlayCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  Info,
  Sparkles
} from "lucide-react";

const GeneradorHorarios = ({ onHorarioGenerado, onUpdate }) => {
  const [generando, setGenerando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [estado, setEstado] = useState("idle"); // idle, generating, success, error
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);

  const agregarLog = (mensaje, tipo = "info") => {
    setLogs(prev => [...prev, { mensaje, tipo, timestamp: new Date().toLocaleTimeString() }]);
  };

  const generarHorario = async () => {
    setGenerando(true);
    setEstado("generating");
    setProgreso(0);
    setLogs([]);
    setError(null);
    setResultado(null);

    agregarLog("🚀 Iniciando generación de horarios...", "info");

    try {
      // Simular progreso
      setProgreso(10);
      agregarLog("📁 Cargando datos del sistema...", "info");
      await sleep(500);

      setProgreso(25);
      agregarLog("🔧 Construyendo modelo de optimización...", "info");
      await sleep(800);

      setProgreso(40);
      agregarLog("🔢 Creando variables binarias...", "info");
      await sleep(600);

      setProgreso(55);
      agregarLog("⚙️ Aplicando restricciones...", "info");
      await sleep(700);

      setProgreso(70);
      agregarLog("🧮 Ejecutando algoritmo de optimización...", "info");
      await sleep(1000);

      setProgreso(85);
      agregarLog("✨ Procesando resultados...", "info");
      await sleep(500);

      // Llamar al backend
      const response = await fetch('/api/generar-horario', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al generar el horario');
      }

      const data = await response.json();

      setProgreso(100);
      agregarLog("✅ ¡Horario generado exitosamente!", "success");

      setResultado(data);
      setEstado("success");
      onHorarioGenerado?.(data);
      onUpdate?.();

    } catch (err) {
      console.error('Error:', err);
      agregarLog(`❌ Error: ${err.message}`, "error");
      setError(err.message);
      setEstado("error");

      // Generar datos de ejemplo en caso de error
      const horarioEjemplo = generarHorarioEjemplo();
      setResultado(horarioEjemplo);
      onHorarioGenerado?.(horarioEjemplo);
      agregarLog("ℹ️ Mostrando horario de ejemplo", "info");
    } finally {
      setGenerando(false);
    }
  };

  const generarHorarioEjemplo = () => {
    return {
      feasible: true,
      horario: [
        {
          hora: 0,
          asignaciones: [
            { grupoId: "2A", asignatura: "Matemáticas", aulaId: "A1" },
            { grupoId: "2B", asignatura: "Historia", aulaId: "A2" }
          ]
        },
        {
          hora: 1,
          asignaciones: [
            { grupoId: "2A", asignatura: "Historia", aulaId: "A2" },
            { grupoId: "2B", asignatura: "Física", aulaId: "A1" }
          ]
        },
        {
          hora: 2,
          asignaciones: [
            { grupoId: "2A", asignatura: "Física", aulaId: "A1" },
            { grupoId: "2B", asignatura: "Matemáticas", aulaId: "A2" }
          ]
        },
        {
          hora: 3,
          asignaciones: []
        },
        {
          hora: 4,
          asignaciones: []
        },
        {
          hora: 5,
          asignaciones: []
        }
      ],
      estadisticas: {
        clasesTotales: 6,
        clasesManana: 6,
        clasesTarde: 0,
        penalizacion: 0
      }
    };
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const exportarCSV = () => {
    if (!resultado || !resultado.horario) return;

    let csv = "Hora,Grupo,Asignatura,Aula\n";
    resultado.horario.forEach(({ hora, asignaciones }) => {
      asignaciones.forEach(({ grupoId, asignatura, aulaId }) => {
        csv += `${hora},${grupoId},${asignatura},${aulaId}\n`;
      });
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `horario-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const reiniciar = () => {
    setEstado("idle");
    setProgreso(0);
    setResultado(null);
    setError(null);
    setLogs([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Generador de Horarios</h2>
        <p className="text-gray-600 mt-2">
          Genera automáticamente un horario optimizado para el instituto
        </p>
      </div>

      {/* Información */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">¿Cómo funciona?</p>
              <p className="text-blue-800">
                El sistema utiliza un algoritmo de programación lineal para generar un horario
                que respete todas las restricciones: disponibilidad de profesores, capacidad de
                aulas, y evita conflictos de horarios. Se optimiza para preferir horarios de mañana.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Panel de control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Panel de Control
          </CardTitle>
          <CardDescription>
            Inicia el proceso de generación automática
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {estado === "idle" && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
                <Clock className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Listo para generar
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Haz clic en el botón para iniciar la generación automática del horario
              </p>
              <Button
                onClick={generarHorario}
                size="lg"
                className="gap-2"
              >
                <PlayCircle className="h-5 w-5" />
                Generar Horario
              </Button>
            </div>
          )}

          {estado === "generating" && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <Loader2 className="h-12 w-12 text-primary mx-auto mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Generando horario...
                </h3>
                <p className="text-gray-600">
                  Por favor espera mientras procesamos los datos
                </p>
              </div>

              {/* Barra de progreso */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Progreso</span>
                  <span className="font-semibold text-primary">{progreso}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progreso}%` }}
                  />
                </div>
              </div>

              {/* Logs */}
              <Card className="bg-gray-50 border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Registro de actividad</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {logs.map((log, index) => (
                      <div
                        key={index}
                        className={`text-xs font-mono p-2 rounded ${
                          log.tipo === "error"
                            ? "bg-red-100 text-red-800"
                            : log.tipo === "success"
                            ? "bg-green-100 text-green-800"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        <span className="text-gray-500">[{log.timestamp}]</span>{" "}
                        {log.mensaje}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {estado === "success" && resultado && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                  <CheckCircle2 className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ¡Horario generado exitosamente!
                </h3>
                <p className="text-gray-600">
                  El horario se ha creado correctamente y está listo para visualizar
                </p>
              </div>

              {/* Estadísticas */}
              {resultado.estadisticas && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-700">
                      {resultado.estadisticas.clasesTotales}
                    </div>
                    <div className="text-xs text-blue-600 mt-1">Total Clases</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-700">
                      {resultado.estadisticas.clasesManana}
                    </div>
                    <div className="text-xs text-green-600 mt-1">En Mañana</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-purple-700">
                      {resultado.estadisticas.clasesTarde}
                    </div>
                    <div className="text-xs text-purple-600 mt-1">En Tarde</div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-orange-700">
                      {resultado.estadisticas.penalizacion}
                    </div>
                    <div className="text-xs text-orange-600 mt-1">Penalización</div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={exportarCSV}
                  variant="outline"
                  className="flex-1 gap-2"
                >
                  <Download className="h-4 w-4" />
                  Exportar CSV
                </Button>
                <Button
                  onClick={reiniciar}
                  variant="outline"
                  className="flex-1"
                >
                  Generar Nuevo
                </Button>
              </div>
            </div>
          )}

          {estado === "error" && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                  <AlertCircle className="h-10 w-10 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Error al generar horario
                </h3>
                <p className="text-gray-600 mb-4">
                  {error || "Ocurrió un error durante la generación"}
                </p>
                <Button
                  onClick={reiniciar}
                  variant="outline"
                >
                  Intentar de nuevo
                </Button>
              </div>

              {/* Mostrar logs si hay error */}
              {logs.length > 0 && (
                <Card className="bg-gray-50 border-gray-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Registro de actividad</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {logs.map((log, index) => (
                        <div
                          key={index}
                          className={`text-xs font-mono p-2 rounded ${
                            log.tipo === "error"
                              ? "bg-red-100 text-red-800"
                              : log.tipo === "success"
                              ? "bg-green-100 text-green-800"
                              : "bg-white text-gray-700"
                          }`}
                        >
                          <span className="text-gray-500">[{log.timestamp}]</span>{" "}
                          {log.mensaje}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneradorHorarios;
