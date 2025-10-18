import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  School,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
  Users,
  BookOpen
} from "lucide-react";

const GestionGrupos = ({ onUpdate }) => {
  const [grupos, setGrupos] = useState([]);
  const [asignaturas, setAsignaturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(null);
  const [nuevoGrupo, setNuevoGrupo] = useState({
    id: "",
    tamano: "",
    asignaturas: []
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
      setGrupos(data.grupos || []);
      setAsignaturas(data.asignaturas || []);
    } catch (err) {
      console.error('Error:', err);
      // Datos de ejemplo para desarrollo
      setGrupos([
        { id: "2A", tamano: 28, asignaturas: ["Mates", "Hist", "Fis"] },
        { id: "2B", tamano: 26, asignaturas: ["Mates", "Hist", "Fis"] }
      ]);
      setAsignaturas([
        { id: "Mates", nombre: "Matemáticas", profesor: "T_Mates" },
        { id: "Hist", nombre: "Historia", profesor: "T_Hist" },
        { id: "Fis", nombre: "Física", profesor: "T_Fis" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const mostrarMensaje = (texto, tipo = "success") => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3000);
  };

  const toggleAsignatura = (asignaturaId, asignaturasActuales, setFunction) => {
    if (asignaturasActuales.includes(asignaturaId)) {
      setFunction(asignaturasActuales.filter(a => a !== asignaturaId));
    } else {
      setFunction([...asignaturasActuales, asignaturaId]);
    }
  };

  const handleCrear = () => {
    if (!nuevoGrupo.id || !nuevoGrupo.tamano) {
      mostrarMensaje("Por favor completa todos los campos obligatorios", "error");
      return;
    }

    if (parseInt(nuevoGrupo.tamano) <= 0) {
      mostrarMensaje("El tamaño del grupo debe ser mayor a 0", "error");
      return;
    }

    if (grupos.find(g => g.id === nuevoGrupo.id)) {
      mostrarMensaje("Ya existe un grupo con ese ID", "error");
      return;
    }

    setGrupos([...grupos, { ...nuevoGrupo, tamano: parseInt(nuevoGrupo.tamano) }]);
    setNuevoGrupo({ id: "", tamano: "", asignaturas: [] });
    setModoCrear(false);
    mostrarMensaje("Grupo creado exitosamente");
    onUpdate?.();
  };

  const handleEditar = (grupo) => {
    setEditando({ ...grupo, tamano: grupo.tamano.toString() });
  };

  const handleGuardarEdicion = () => {
    if (!editando.tamano) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    if (parseInt(editando.tamano) <= 0) {
      mostrarMensaje("El tamaño del grupo debe ser mayor a 0", "error");
      return;
    }

    setGrupos(grupos.map(g =>
      g.id === editando.id ? { ...editando, tamano: parseInt(editando.tamano) } : g
    ));
    setEditando(null);
    mostrarMensaje("Grupo actualizado exitosamente");
    onUpdate?.();
  };

  const handleEliminar = (id) => {
    if (confirm("¿Estás seguro de eliminar este grupo?")) {
      setGrupos(grupos.filter(g => g.id !== id));
      mostrarMensaje("Grupo eliminado exitosamente");
      onUpdate?.();
    }
  };

  const getNombreAsignatura = (asignaturaId) => {
    const asignatura = asignaturas.find(a => a.id === asignaturaId);
    return asignatura ? asignatura.nombre : asignaturaId;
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
          <h2 className="text-3xl font-bold text-gray-900">Gestión de Grupos</h2>
          <p className="text-gray-600 mt-2">
            Administra los grupos de estudiantes y sus asignaturas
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
              Nuevo Grupo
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
              <School className="h-5 w-5" />
              Nuevo Grupo
            </CardTitle>
            <CardDescription>
              Completa los datos del nuevo grupo
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID del Grupo *
                </label>
                <input
                  type="text"
                  value={nuevoGrupo.id}
                  onChange={(e) => setNuevoGrupo({
                    ...nuevoGrupo,
                    id: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ej: 2A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Users className="inline h-4 w-4 mr-1" />
                  Tamaño del Grupo *
                </label>
                <input
                  type="number"
                  value={nuevoGrupo.tamano}
                  onChange={(e) => setNuevoGrupo({
                    ...nuevoGrupo,
                    tamano: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Número de alumnos"
                  min="1"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <BookOpen className="inline h-4 w-4 mr-1" />
                Asignaturas
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {asignaturas.map(asignatura => (
                  <button
                    key={asignatura.id}
                    type="button"
                    onClick={() => toggleAsignatura(
                      asignatura.id,
                      nuevoGrupo.asignaturas,
                      (newVal) => setNuevoGrupo({ ...nuevoGrupo, asignaturas: newVal })
                    )}
                    className={`px-4 py-3 rounded-md border-2 transition-all text-left ${
                      nuevoGrupo.asignaturas.includes(asignatura.id)
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="font-medium">{asignatura.nombre}</div>
                    <div className="text-xs opacity-75">{asignatura.id}</div>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Selecciona las asignaturas que cursará este grupo
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setModoCrear(false);
                  setNuevoGrupo({ id: "", tamano: "", asignaturas: [] });
                }}
              >
                Cancelar
              </Button>
              <Button onClick={handleCrear} className="gap-2">
                <Save className="h-4 w-4" />
                Guardar Grupo
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de grupos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <School className="h-5 w-5" />
            Grupos Registrados ({grupos.length})
          </CardTitle>
          <CardDescription>
            Lista completa de grupos del instituto
          </CardDescription>
        </CardHeader>
        <CardContent>
          {grupos.length === 0 ? (
            <div className="text-center py-12">
              <School className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No hay grupos registrados</p>
              <p className="text-sm text-gray-400 mt-1">
                Comienza agregando un nuevo grupo
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {grupos.map((grupo) => (
                <Card key={grupo.id} className="border-gray-200">
                  {editando?.id === grupo.id ? (
                    <CardContent className="pt-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            ID del Grupo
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
                            Tamaño del Grupo
                          </label>
                          <input
                            type="number"
                            value={editando.tamano}
                            onChange={(e) => setEditando({
                              ...editando,
                              tamano: e.target.value
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            min="1"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <BookOpen className="inline h-4 w-4 mr-1" />
                          Asignaturas
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                          {asignaturas.map(asignatura => (
                            <button
                              key={asignatura.id}
                              type="button"
                              onClick={() => toggleAsignatura(
                                asignatura.id,
                                editando.asignaturas,
                                (newVal) => setEditando({ ...editando, asignaturas: newVal })
                              )}
                              className={`px-4 py-3 rounded-md border-2 transition-all text-left ${
                                editando.asignaturas.includes(asignatura.id)
                                  ? "bg-primary text-white border-primary"
                                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              <div className="font-medium">{asignatura.nombre}</div>
                              <div className="text-xs opacity-75">{asignatura.id}</div>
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
                          <div className="flex items-center gap-3 mb-3">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                              {grupo.id}
                            </span>
                            <div className="flex items-center gap-1 text-gray-600">
                              <Users className="h-4 w-4" />
                              <span className="text-sm font-medium">{grupo.tamano} alumnos</span>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 mb-2 font-medium">
                              <BookOpen className="inline h-4 w-4 mr-1" />
                              Asignaturas ({grupo.asignaturas.length}):
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {grupo.asignaturas.length === 0 ? (
                                <span className="text-sm text-gray-400 italic">Sin asignaturas asignadas</span>
                              ) : (
                                grupo.asignaturas.map(asigId => (
                                  <span
                                    key={asigId}
                                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                                  >
                                    {getNombreAsignatura(asigId)}
                                  </span>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditar(grupo)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleEliminar(grupo.id)}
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

export default GestionGrupos;
