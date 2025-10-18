import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Users,
  School,
  Building,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const Dashboard = ({ onNavigateToGenerate, datosActualizados }) => {
  const [stats, setStats] = useState({
    asignaturas: 0,
    profesores: 0,
    grupos: 0,
    aulas: 0,
    horas: 0,
    totalClases: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarEstadisticas();
  }, [datosActualizados]);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/estadisticas");

      if (!response.ok) {
        throw new Error("Error al cargar estadísticas");
      }

      const data = await response.json();
      setStats(data);
      setError(null);
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
      // Datos de ejemplo para desarrollo
      setStats({
        asignaturas: 3,
        profesores: 3,
        grupos: 2,
        aulas: 2,
        horas: 6,
        totalClases: 6,
      });
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, description }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-gray-900">{value}</div>
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-2">
          Resumen general del sistema de gestión de horarios
        </p>
      </div>

      {/* Alert de error si existe */}
      {error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-amber-900">
                Modo de desarrollo
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-700">
              No se pudo conectar con el backend. Mostrando datos de ejemplo.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Asignaturas"
          value={stats.asignaturas}
          icon={BookOpen}
          color="bg-blue-500"
          description="Materias registradas"
        />
        <StatCard
          title="Profesores"
          value={stats.profesores}
          icon={Users}
          color="bg-green-500"
          description="Docentes activos"
        />
        <StatCard
          title="Grupos"
          value={stats.grupos}
          icon={School}
          color="bg-purple-500"
          description="Clases organizadas"
        />
        <StatCard
          title="Aulas"
          value={stats.aulas}
          icon={Building}
          color="bg-orange-500"
          description="Espacios disponibles"
        />
        <StatCard
          title="Horas"
          value={stats.horas}
          icon={Clock}
          color="bg-indigo-500"
          description="Franjas horarias"
        />
        <StatCard
          title="Total Clases"
          value={stats.totalClases}
          icon={TrendingUp}
          color="bg-pink-500"
          description="Clases a organizar"
        />
      </div>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Generar Horario
            </CardTitle>
            <CardDescription>
              Crea automáticamente un horario optimizado basado en las
              restricciones configuradas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={onNavigateToGenerate} className="w-full" size="lg">
              Ir a Generador de Horarios
            </Button>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-green-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Estado del Sistema
            </CardTitle>
            <CardDescription>
              Información sobre la configuración actual del sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Estado:</span>
              <span className="font-semibold text-green-600">Operativo</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Datos cargados:</span>
              <span className="font-semibold text-gray-900">
                {stats.asignaturas +
                  stats.profesores +
                  stats.grupos +
                  stats.aulas}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Configuración:</span>
              <span className="font-semibold text-gray-900">Completa</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Información adicional */}
      <Card>
        <CardHeader>
          <CardTitle>Cómo usar el sistema</CardTitle>
          <CardDescription>
            Pasos para generar un horario optimizado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center font-semibold">
                1
              </span>
              <div>
                <p className="font-medium text-gray-900">Configurar Datos</p>
                <p className="text-sm text-gray-600">
                  Añade asignaturas, profesores, grupos y aulas en las pestañas
                  correspondientes
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center font-semibold">
                2
              </span>
              <div>
                <p className="font-medium text-gray-900">
                  Definir Restricciones
                </p>
                <p className="text-sm text-gray-600">
                  Establece la disponibilidad de profesores y capacidad de aulas
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center font-semibold">
                3
              </span>
              <div>
                <p className="font-medium text-gray-900">Generar Horario</p>
                <p className="text-sm text-gray-600">
                  Usa el algoritmo de optimización para crear el horario
                  automáticamente
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center font-semibold">
                4
              </span>
              <div>
                <p className="font-medium text-gray-900">
                  Visualizar y Exportar
                </p>
                <p className="text-sm text-gray-600">
                  Revisa el horario generado y expórtalo en el formato deseado
                </p>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
