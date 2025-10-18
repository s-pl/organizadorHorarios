import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Dashboard from "./components/Dashboard";
import GestionAsignaturas from "./components/GestionAsignaturas";
import GestionProfesores from "./components/GestionProfesores";
import GestionGrupos from "./components/GestionGrupos";
import GestionAulas from "./components/GestionAulas";
import GeneradorHorarios from "./components/GeneradorHorarios";
import VisualizadorHorarios from "./components/VisualizadorHorarios";
import {
  Calendar,
  Users,
  BookOpen,
  School,
  Clock,
  LayoutDashboard,
  Building,
} from "lucide-react";

function App() {
  const [horarioGenerado, setHorarioGenerado] = useState(null);
  const [datosActualizados, setDatosActualizados] = useState(0);

  const handleHorarioGenerado = (horario) => {
    setHorarioGenerado(horario);
  };

  const handleDatosActualizados = () => {
    setDatosActualizados((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <School className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Sistema de Horarios - El Rincón
                </h1>
                <p className="text-sm text-gray-500">
                  Gestión inteligente de horarios escolares
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>Instituto con +1000 alumnos</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-flex mb-8 bg-white shadow-md">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="asignaturas" className="gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Asignaturas</span>
            </TabsTrigger>
            <TabsTrigger value="profesores" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Profesores</span>
            </TabsTrigger>
            <TabsTrigger value="grupos" className="gap-2">
              <School className="h-4 w-4" />
              <span className="hidden sm:inline">Grupos</span>
            </TabsTrigger>
            <TabsTrigger value="aulas" className="gap-2">
              <Building className="h-4 w-4" />
              <span className="hidden sm:inline">Aulas</span>
            </TabsTrigger>
            <TabsTrigger value="generar" className="gap-2">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Generar</span>
            </TabsTrigger>
            <TabsTrigger value="horarios" className="gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Horarios</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-4">
            <Dashboard
              onNavigateToGenerate={() => {
                const generateTab = document.querySelector('[value="generar"]');
                if (generateTab) generateTab.click();
              }}
              datosActualizados={datosActualizados}
            />
          </TabsContent>

          <TabsContent value="asignaturas" className="space-y-4">
            <GestionAsignaturas onUpdate={handleDatosActualizados} />
          </TabsContent>

          <TabsContent value="profesores" className="space-y-4">
            <GestionProfesores onUpdate={handleDatosActualizados} />
          </TabsContent>

          <TabsContent value="grupos" className="space-y-4">
            <GestionGrupos onUpdate={handleDatosActualizados} />
          </TabsContent>

          <TabsContent value="aulas" className="space-y-4">
            <GestionAulas onUpdate={handleDatosActualizados} />
          </TabsContent>

          <TabsContent value="generar" className="space-y-4">
            <GeneradorHorarios
              onHorarioGenerado={handleHorarioGenerado}
              onUpdate={handleDatosActualizados}
            />
          </TabsContent>

          <TabsContent value="horarios" className="space-y-4">
            <VisualizadorHorarios horario={horarioGenerado} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white border-t py-6">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-600">
              © 2024 Instituto El Rincón - Sistema de Gestión de Horarios
            </p>
            <p className="text-xs text-gray-500">
              Powered by React + Vite + Shadcn UI
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
