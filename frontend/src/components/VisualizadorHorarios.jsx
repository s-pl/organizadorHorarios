import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Download,
  Printer,
  AlertCircle,
  Clock,
  Building,
  School,
  Filter
} from "lucide-react";
import { useState } from "react";

const VisualizadorHorarios = ({ horario }) => {
  const [filtroGrupo, setFiltroGrupo] = useState(null);
  const [vistaActual, setVistaActual] = useState("completa"); // completa, porGrupo

  if (!horario || !horario.horario) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Visualizador de Horarios</h2>
          <p className="text-gray-600 mt-2">
            Visualiza y exporta los horarios generados
          </p>
        </div>

        <Card className="border-gray-200">
          <CardContent className="py-20">
            <div className="text-center">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No hay horario generado
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Ve a la pestaña "Generar" para crear un horario automáticamente
                basado en tus datos configurados
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Obtener lista única de grupos
  const grupos = [...new Set(
    horario.horario.flatMap(h => h.asignaciones.map(a => a.grupoId))
  )].sort();

  const exportarPDF = () => {
    window.print();
  };

  const exportarJSON = () => {
    const dataStr = JSON.stringify(horario, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `horario-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const horarioFiltrado = filtroGrupo
    ? {
        ...horario,
        horario: horario.horario.map(h => ({
          ...h,
          asignaciones: h.asignaciones.filter(a => a.grupoId === filtroGrupo)
        }))
      }
    : horario;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Visualizador de Horarios</h2>
          <p className="text-gray-600 mt-2">
            Horario generado el {new Date().toLocaleDateString('es-ES', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={exportarJSON}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            JSON
          </Button>
          <Button
            onClick={exportarPDF}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      {horario.estadisticas && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Clases</p>
                  <p className="text-3xl font-bold text-blue-900 mt-1">
                    {horario.estadisticas.clasesTotales}
                  </p>
                </div>
                <Clock className="h-10 w-10 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Mañana</p>
                  <p className="text-3xl font-bold text-green-900 mt-1">
                    {horario.estadisticas.clasesManana}
                  </p>
                </div>
                <Clock className="h-10 w-10 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Tarde</p>
                  <p className="text-3xl font-bold text-purple-900 mt-1">
                    {horario.estadisticas.clasesTarde}
                  </p>
                </div>
                <Clock className="h-10 w-10 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Penalización</p>
                  <p className="text-3xl font-bold text-orange-900 mt-1">
                    {horario.estadisticas.penalizacion}
                  </p>
                </div>
                <AlertCircle className="h-10 w-10 text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filtros */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtros
              </CardTitle>
              <CardDescription>
                Filtra el horario por grupo
              </CardDescription>
            </div>
            {filtroGrupo && (
              <Button
                onClick={() => setFiltroGrupo(null)}
                variant="outline"
                size="sm"
              >
                Limpiar filtro
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {grupos.map(grupo => (
              <Button
                key={grupo}
                onClick={() => setFiltroGrupo(filtroGrupo === grupo ? null : grupo)}
                variant={filtroGrupo === grupo ? "default" : "outline"}
                size="sm"
                className="gap-2"
              >
                <School className="h-4 w-4" />
                {grupo}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Horario - Vista de tabla */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Horario {filtroGrupo ? `- Grupo ${filtroGrupo}` : '- Vista Completa'}
          </CardTitle>
          <CardDescription>
            Distribución de clases por hora y grupo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-primary/10 to-primary/5">
                  <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900 bg-primary/20">
                    Hora
                  </th>
                  {grupos.map(grupo => (
                    <th
                      key={grupo}
                      className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <School className="h-4 w-4" />
                        {grupo}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {horarioFiltrado.horario.map(({ hora, asignaciones }) => (
                  <tr key={hora} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-300 px-4 py-4 font-semibold text-gray-900 bg-gray-50">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" />
                        <span>Hora {hora}</span>
                      </div>
                      <span className="text-xs text-gray-500 ml-6">
                        {hora < 3 ? '🌅 Mañana' : '🌆 Tarde'}
                      </span>
                    </td>
                    {grupos.map(grupo => {
                      const asignacion = asignaciones.find(a => a.grupoId === grupo);
                      return (
                        <td
                          key={grupo}
                          className={`border border-gray-300 px-4 py-4 text-center ${
                            asignacion
                              ? 'bg-gradient-to-br from-blue-50 to-indigo-50'
                              : 'bg-white'
                          }`}
                        >
                          {asignacion ? (
                            <div className="space-y-1">
                              <div className="font-semibold text-gray-900">
                                {asignacion.asignatura}
                              </div>
                              <div className="flex items-center justify-center gap-1 text-xs text-gray-600">
                                <Building className="h-3 w-3" />
                                <span>{asignacion.aulaId}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Vista por grupo individual */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {grupos.map(grupo => {
          const clasesGrupo = horarioFiltrado.horario
            .flatMap(h => h.asignaciones.filter(a => a.grupoId === grupo))
            .sort((a, b) => {
              const horaA = horarioFiltrado.horario.find(h =>
                h.asignaciones.some(asig => asig === a)
              )?.hora || 0;
              const horaB = horarioFiltrado.horario.find(h =>
                h.asignaciones.some(asig => asig === b)
              )?.hora || 0;
              return horaA - horaB;
            });

          return (
            <Card key={grupo} className="border-primary/20">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
                <CardTitle className="flex items-center gap-2">
                  <School className="h-5 w-5 text-primary" />
                  Grupo {grupo}
                </CardTitle>
                <CardDescription>
                  {clasesGrupo.length} clases programadas
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {clasesGrupo.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">
                    Sin clases asignadas
                  </p>
                ) : (
                  <div className="space-y-2">
                    {horarioFiltrado.horario.map(({ hora, asignaciones }) => {
                      const asignacion = asignaciones.find(a => a.grupoId === grupo);
                      if (!asignacion) return null;

                      return (
                        <div
                          key={hora}
                          className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100"
                        >
                          <div className="flex-shrink-0 w-16 text-center">
                            <div className="text-sm font-semibold text-primary">
                              Hora {hora}
                            </div>
                            <div className="text-xs text-gray-500">
                              {hora < 3 ? '🌅' : '🌆'}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">
                              {asignacion.asignatura}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                              <Building className="h-3 w-3" />
                              <span>Aula: {asignacion.aulaId}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default VisualizadorHorarios;
