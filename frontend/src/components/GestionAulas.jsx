import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
  Users
} from "lucide-react";

const GestionAulas = ({ onUpdate }) => {
  const [aulas, setAulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(null);
  const [nuevaAula, setNuevaAula] = useState({
    id: "",
    capacidad: ""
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
      setAulas(data.aulas || []);
    } catch (err) {
      console.error('Error:', err);
      // Datos de ejemplo para desarrollo
      setAulas([
        { id: "A1", capacidad: 30 },
        { id: "A2", capacidad: 25 }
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
    if (!nuevaAula.id || !nuevaAula.capacidad) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    if (parseInt(nuevaAula.capacidad) <= 0) {
      mostrarMensaje("La capacidad debe ser mayor a 0", "error");
      return;
    }

    if (aulas.find(a => a.id === nuevaAula.id)) {
      mostrarMensaje("Ya existe un aula con ese ID", "error");
      return;
    }

    setAulas([...aulas, { ...nuevaAula, capacidad: parseInt(nuevaAula.capacidad) }]);
    setNuevaAula({ id: "", capacidad: "" });
    setModoCrear(false);
    mostrarMensaje("Aula creada exitosamente");
    onUpdate?.();
  };

  const handleEditar = (aula) => {
    setEditando({ ...aula, capacidad: aula.capacidad.toString() });
  };

  const handleGuardarEdicion = () => {
    if (!editando.capacidad) {
      mostrarMensaje("Por favor completa todos los campos", "error");
      return;
    }

    if (parseInt(editando.capacidad) <= 0) {
      mostrarMensaje("La capacidad debe ser mayor a 0", "error");
      return;
    }

    setAulas(aulas.map(a =>
      a.id === editando.id ? { ...editando, capacidad: parseInt(editando.capacidad) } : a
    ));
    setEditando(null);
    mostrarMensaje("Aula actualizada exitosamente");
    onUpdate?.();
  };

  const handleEliminar = (id) => {
    if (confirm("¿Estás seguro de eliminar esta aula?")) {
      setAulas(aulas.filter(a => a.id !== id));
      mostrarMensaje("Aula eliminada exitosamente");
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
          <h2 className="text-3xl font-bold text-gray-900">Gestión de Aulas</h2>
          <p className="text-gray-600 mt-2">
            Administra las aulas y su capacidad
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
              Nueva Aula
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
              <Building className="h-5 w-5" />
              Nueva Aula
            </CardTitle>
            <CardDescription>
              Completa los datos de la nueva aula
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID del Aula *
                </label>
                <input
                  type="text"
                  value={nuevaAula.id}
                  onChange={(e) => setNuevaAula({
                    ...nuevaAula,
                    id: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ej: A101"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Users className="inline h-4 w-4 mr-1" />
                  Capacidad *
                </label>
                <input
                  type="number"
                  value={nuevaAula.capacidad}
                  onChange={(e) => setNuevaAula({
                    ...nuevaAula,
                    capacidad: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Número de estudiantes"
                  min="1"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setModoCrear(false);
                  setNuevaAula({ id: "", capacidad: "" });
                }}
              >
                Cancelar
              </Button>
              <Button onClick={handleCrear} className="gap-2">
                <Save className="h-4 w-4" />
                Guardar Aula
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de aulas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Aulas Registradas ({aulas.length})
          </CardTitle>
          <CardDescription>
            Lista completa de aulas del instituto
          </CardDescription>
        </CardHeader>
        <CardContent>
          {aulas.length === 0 ? (
            <div className="text-center py-12">
              <Building className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No hay aulas registradas</p>
              <p className="text-sm text-gray-400 mt-1">
                Comienza agregando una nueva aula
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aulas.map((aula) => (
                <Card key={aula.id} className="border-gray-200 hover:shadow-md transition-shadow">
                  {editando?.id === aula.id ? (
                    <CardContent className="pt-6 space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          ID del Aula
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
                          Capacidad
                        </label>
                        <input
                          type="number"
                          value={editando.capacidad}
                          onChange={(e) => setEditando({
                            ...editando,
                            capacidad: e.target.value
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                          min="1"
                        />
                      </div>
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
                    </CardContent>
                  ) : (
                    <CardContent className="pt-6">
                      <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 mb-3">
                          <Building className="h-8 w-8 text-orange-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {aula.id}
                        </h3>
                        <div className="flex items-center justify-center gap-1 text-gray-600">
                          <Users className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            Capacidad: {aula.capacidad}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditar(aula)}
                          className="flex-1"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleEliminar(aula.id)}
                          className="flex-1"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Eliminar
                        </Button>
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

export default GestionAulas;
