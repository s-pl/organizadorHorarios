import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
  Clock
} from "lucide-react";

const GestionProfesores = ({ onUpdate }) => {
  const [profesores, setProfesores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(null);
  const [nuevoProfesor, setNuevoProfesor] = useState({
    id: "",
    nombre: "",
    noDisponible: []
  });
  const [modoCrear, setModoCrear] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const horasDisponibles = [0, 1, 2, 3, 4, 5];

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/datos');

      if (!response.ok) {
        throw new Error('Error al cargar datos');
      }

      const data = await response.json();
      setProfesores(data.profesores || []);
    } catch (err) {
      console.error('Error:', err);
      // Datos de ejemplo para desarrollo
      setProfesores([
        { id: "T_Mates", nombre: "Profe Matemáticas", noDisponible: [5] },
        { id: "T_Hist", nombre: "Profe Historia", noDisponible: [] },
        { id: "T_Fis", nombre: "Profe Física", noDisponible: [0] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const mostrarMensaje = (texto, tipo = "success") => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3000);
  };

  const toggleHoraNoDisponible = (hora, noDisponible, setFunction) => {
    if (noDisponible.includes(hora)) {
      setFunction(noDisponible.filter(h => h !== hora));
    } else {
      setFunction([...noDisponible, hora]);
    }
  };

  const handleCrear = () => {
    if (!nuevoProfesor.id || !nuevoProfesor.nombre) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    if (profesores.find(p => p.id === nuevoProfesor.id)) {
      mostrarMensaje("Ya existe un profesor con ese ID", "error");
      return;
    }

    setProfesores([...profesores, nuevoProfesor]);
    setNuevoProfesor({ id: "", nombre: "", noDisponible: [] });
    setModoCrear(false);
    mostrarMensaje("Profesor creado exitosamente");
    onUpdate?.();
  };

  const handleEditar = (profesor) => {
    setEditando({ ...profesor });
  };

  const handleGuardarEdicion = () => {
    if (!editando.nombre) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    setProfesores(profesores.map(p =>
      p.id === editando.id ? editando : p
    ));
    setEditando(null);
    mostrarMensaje("Profesor actualizado exitosamente");
    onUpdate?.();
  };

  const handleEliminar = (id) => {
    if (confirm("¿Estás seguro de eliminar este profesor?")) {
      setProfesores(profesores.filter(p => p.id !== id));
      mostrarMensaje("Profesor eliminado exitosamente");
      onUpdate?.();
    }
  };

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Gestión de Profesores</h2>
          <p className="text-gray-600 mt-2">
            Administra los profesores y su disponibilidad horaria
          </p>
        </div>
        <Button
          onClick={() => setModoCrear(!modoCrear)}
          className="gap-2"
          size="lg"
        >
          {modoCrear ? (
            <>
              <X className="h-4 w-4" />
              Cancelar
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Nuevo Profesor
            </>
          )}
        </Button>
      </div>

      {/* Mensaje de feedback */}
      {mensaje && (
        <Card className={`border-2 ${
          mensaje.tipo === "success"
            ? "border-green-200 bg-green-50"
            : "border-red-200 bg-red-50"
        }`}>
          <CardContent className="py-4">
            <div className="flex items-center gap-2">
              {mensaje.tipo === "success" ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600" />
              )}
              <p className={`font-medium ${
                mensaje.tipo === "success" ? "text-green-900" : "text-red-900"
              }`}>
                {mensaje.texto}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Formulario de creación */}
      {modoCrear && (
        <Card className="border-primary/30 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Nuevo Profesor
            </CardTitle>
            <CardDescription>
              Completa los datos del nuevo profesor
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID *
                </label>
                <input
                  type="text"
                  value={nuevoProfesor.id}
                  onChange={(e) => setNuevoProfesor({
                    ...nuevoProfesor,
                    id: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ej: T_001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={nuevoProfesor.nombre}
                  onChange={(e) => setNuevoProfesor({
                    ...nuevoProfesor,
                    nombre: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ej: Juan Pérez"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="inline h-4 w-4 mr-1" />
                Horas NO Disponibles
              </label>
              <div className="flex flex-wrap gap-2">
                {horasDisponibles.map(hora => (
                  <button
                    key={hora}
                    type="button"
                    onClick={() => toggleHoraNoDisponible(
                      hora,
                      nuevoProfesor.noDisponible,
                      (newVal) => setNuevoProfesor({ ...nuevoProfesor, noDisponible: newVal })
                    )}
                    className={`px-4 py-2 rounded-md border-2 transition-all ${
                      nuevoProfesor.noDisponible.includes(hora)
                        ? "bg-red-500 text-white border-red-600"
                        : "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                    }`}
                  >
                    Hora {hora}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Haz clic en las horas en las que el profesor NO está disponible
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setModoCrear(false);
                  setNuevoProfesor({ id: "", nombre: "", noDisponible: [] });
                }}
              >
                Cancelar
              </Button>
              <Button onClick={handleCrear} className="gap-2">
                <Save className="h-4 w-4" />
                Guardar Profesor
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de profesores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Profesores Registrados ({profesores.length})
          </CardTitle>
          <CardDescription>
            Lista completa de profesores del instituto
          </CardDescription>
        </CardHeader>
        <CardContent>
          {profesores.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No hay profesores registrados</p>
              <p className="text-sm text-gray-400 mt-1">
                Comienza agregando un nuevo profesor
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {profesores.map((profesor) => (
                <Card key={profesor.id} className="border-gray-200">
                  {editando?.id === profesor.id ? (
                    <CardContent className="pt-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            ID
                          </label>
                          <input
                            type="text"
                            value={editando.id}
                            disabled
                            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nombre
                          </label>
                          <input
                            type="text"
                            value={editando.nombre}
                            onChange={(e) => setEditando({
                              ...editando,
                              nombre: e.target.value
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Clock className="inline h-4 w-4 mr-1" />
                          Horas NO Disponibles
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {horasDisponibles.map(hora => (
                            <button
                              key={hora}
                              type="button"
                              onClick={() => toggleHoraNoDisponible(
                                hora,
                                editando.noDisponible,
                                (newVal) => setEditando({ ...editando, noDisponible: newVal })
                              )}
                              className={`px-4 py-2 rounded-md border-2 transition-all ${
                                editando.noDisponible.includes(hora)
                                  ? "bg-red-500 text-white border-red-600"
                                  : "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                              }`}
                            >
                              Hora {hora}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setEditando(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <Button onClick={handleGuardarEdicion}>
                          <Save className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  ) : (
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {profesor.id}
                            </span>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {profesor.nombre}
                            </h3>
                          </div>
                          <div className="mt-2">
                            <p className="text-sm text-gray-600 mb-2">
                              <Clock className="inline h-4 w-4 mr-1" />
                              Disponibilidad:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {horasDisponibles.map(hora => (
                                <span
                                  key={hora}
                                  className={`px-3 py-1 rounded text-xs font-medium ${
                                    profesor.noDisponible.includes(hora)
                                      ? "bg-red-100 text-red-700"
                                      : "bg-green-100 text-green-700"
                                  }`}
                                >
                                  Hora {hora}: {profesor.noDisponible.includes(hora) ? "No disponible" : "Disponible"}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditar(profesor)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleEliminar(profesor.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GestionProfesores;
