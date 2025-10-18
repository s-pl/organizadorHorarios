import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

const GestionAsignaturas = ({ onUpdate }) => {
  const [asignaturas, setAsignaturas] = useState([]);
  const [profesores, setProfesores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(null);
  const [nuevaAsignatura, setNuevaAsignatura] = useState({
    id: "",
    nombre: "",
    profesor: ""
  });
  const [modoCrear, setModoCrear] = useState(false);
  const [mensaje, setMensaje] = useState(null);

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
      setAsignaturas(data.asignaturas || []);
      setProfesores(data.profesores || []);
    } catch (err) {
      console.error('Error:', err);
      // Datos de ejemplo para desarrollo
      setAsignaturas([
        { id: "Mates", nombre: "Matemáticas", profesor: "T_Mates" },
        { id: "Hist", nombre: "Historia", profesor: "T_Hist" },
        { id: "Fis", nombre: "Física", profesor: "T_Fis" }
      ]);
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

  const handleCrear = () => {
    if (!nuevaAsignatura.id || !nuevaAsignatura.nombre || !nuevaAsignatura.profesor) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    if (asignaturas.find(a => a.id === nuevaAsignatura.id)) {
      mostrarMensaje("Ya existe una asignatura con ese ID", "error");
      return;
    }

    setAsignaturas([...asignaturas, nuevaAsignatura]);
    setNuevaAsignatura({ id: "", nombre: "", profesor: "" });
    setModoCrear(false);
    mostrarMensaje("Asignatura creada exitosamente");
    onUpdate?.();
  };

  const handleEditar = (asignatura) => {
    setEditando({ ...asignatura });
  };

  const handleGuardarEdicion = () => {
    if (!editando.nombre || !editando.profesor) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    setAsignaturas(asignaturas.map(a =>
      a.id === editando.id ? editando : a
    ));
    setEditando(null);
    mostrarMensaje("Asignatura actualizada exitosamente");
    onUpdate?.();
  };

  const handleEliminar = (id) => {
    if (confirm("¿Estás seguro de eliminar esta asignatura?")) {
      setAsignaturas(asignaturas.filter(a => a.id !== id));
      mostrarMensaje("Asignatura eliminada exitosamente");
      onUpdate?.();
    }
  };

  const getNombreProfesor = (profesorId) => {
    const profesor = profesores.find(p => p.id === profesorId);
    return profesor ? profesor.nombre : profesorId;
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
          <h2 className="text-3xl font-bold text-gray-900">Gestión de Asignaturas</h2>
          <p className="text-gray-600 mt-2">
            Administra las asignaturas del instituto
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
              Nueva Asignatura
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
              <BookOpen className="h-5 w-5" />
              Nueva Asignatura
            </CardTitle>
            <CardDescription>
              Completa los datos de la nueva asignatura
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID *
                </label>
                <input
                  type="text"
                  value={nuevaAsignatura.id}
                  onChange={(e) => setNuevaAsignatura({
                    ...nuevaAsignatura,
                    id: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ej: MAT101"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={nuevaAsignatura.nombre}
                  onChange={(e) => setNuevaAsignatura({
                    ...nuevaAsignatura,
                    nombre: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ej: Matemáticas"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profesor *
                </label>
                <select
                  value={nuevaAsignatura.profesor}
                  onChange={(e) => setNuevaAsignatura({
                    ...nuevaAsignatura,
                    profesor: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Selecciona un profesor</option>
                  {profesores.map(prof => (
                    <option key={prof.id} value={prof.id}>
                      {prof.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setModoCrear(false);
                  setNuevaAsignatura({ id: "", nombre: "", profesor: "" });
                }}
              >
                Cancelar
              </Button>
              <Button onClick={handleCrear} className="gap-2">
                <Save className="h-4 w-4" />
                Guardar Asignatura
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de asignaturas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Asignaturas Registradas ({asignaturas.length})
          </CardTitle>
          <CardDescription>
            Lista completa de asignaturas del instituto
          </CardDescription>
        </CardHeader>
        <CardContent>
          {asignaturas.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No hay asignaturas registradas</p>
              <p className="text-sm text-gray-400 mt-1">
                Comienza agregando una nueva asignatura
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Nombre
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Profesor
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {asignaturas.map((asignatura) => (
                    <tr key={asignatura.id} className="hover:bg-gray-50">
                      {editando?.id === asignatura.id ? (
                        <>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {asignatura.id}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={editando.nombre}
                              onChange={(e) => setEditando({
                                ...editando,
                                nombre: e.target.value
                              })}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={editando.profesor}
                              onChange={(e) => setEditando({
                                ...editando,
                                profesor: e.target.value
                              })}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                              {profesores.map(prof => (
                                <option key={prof.id} value={prof.id}>
                                  {prof.nombre}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditando(null)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                onClick={handleGuardarEdicion}
                              >
                                <Save className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {asignatura.id}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {asignatura.nombre}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {getNombreProfesor(asignatura.profesor)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditar(asignatura)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleEliminar(asignatura.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GestionAsignaturas;
