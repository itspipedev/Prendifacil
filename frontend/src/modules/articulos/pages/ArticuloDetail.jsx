import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { articuloService } from '../services/articuloService';
import { useAuth } from '../../../contexts/AuthContext';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import toast from 'react-hot-toast';

const ArticuloDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [articulo, setArticulo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmChangeEstado, setConfirmChangeEstado] = useState({ open: false, newEstado: null });

  useEffect(() => {
    const fetchArticulo = async () => {
      try {
        const response = await articuloService.getArticuloById(id);
        setArticulo(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el artículo');
      } finally {
        setLoading(false);
      }
    };

    fetchArticulo();
  }, [id]);

  const handleChangeEstado = async (newEstado) => {
    try {
      await articuloService.updateArticulo(id, { estado: newEstado });
      setArticulo({ ...articulo, estado: newEstado });
      toast.success(`Estado del artículo cambiado a ${newEstado}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cambiar el estado del artículo');
    }
    setConfirmChangeEstado({ open: false, newEstado: null });
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!articulo) return <ErrorMessage message="Artículo no encontrado" />;

  const isAdmin = userRoles.includes('Admin');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Detalles del Artículo</h1>
              <p className="text-blue-100 mt-2">ID: {articulo.id_articulo_pk}</p>
            </div>
            <div className="flex gap-3">
              {isAdmin && (
                <Button
                  variant="secondary"
                  onClick={() => navigate(`/articulos/${id}/editar`)}
                  className="bg-white text-blue-600 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-md"
                >
                  Editar
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => navigate('/articulos')}
                className="bg-white text-blue-600 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-md"
              >
                Volver
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Artículo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <p className="flex justify-between"><span className="font-medium text-gray-600">ID Artículo:</span> <span className="text-gray-900">{articulo.id_articulo_pk}</span></p>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Nombre:</span> <span className="text-gray-900">{articulo.nombre_articulo}</span></p>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Tipo:</span> <span className="text-gray-900">{articulo.tipo_articulo}</span></p>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Valor Estimado:</span> <span className="text-gray-900 font-semibold">{formatCurrency(articulo.valor_estimado)}</span></p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-600">Estado:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-900">{articulo.estado}</span>
                    {isAdmin && articulo.estado === 'empeñado' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmChangeEstado({ open: true, newEstado: 'retirado' })}
                        className="text-xs"
                      >
                        Marcar como Retirado
                      </Button>
                    )}
                    {isAdmin && articulo.estado === 'retirado' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmChangeEstado({ open: true, newEstado: 'disponible' })}
                        className="text-xs"
                      >
                        Marcar como Disponible
                      </Button>
                    )}
                  </div>
                </div>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha de Creación:</span> <span className="text-gray-900">{formatDate(articulo.creado_en)}</span></p>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Última Actualización:</span> <span className="text-gray-900">{formatDate(articulo.fecha_actualizacion)}</span></p>
              </div>
            </div>
          </Card>

          {articulo.empeño && (
            <>
              <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Empeño</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <p className="flex justify-between"><span className="font-medium text-gray-600">ID Empeño:</span> <span className="text-gray-900">{articulo.empeño.id_empeno_pk}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha del Empeño:</span> <span className="text-gray-900">{formatDate(articulo.empeño.fecha_empeno)}</span></p>
                  </div>
                  <div className="space-y-3">
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Valor Total del Empeño:</span> <span className="text-gray-900 font-semibold">{formatCurrency(articulo.empeño.valor_total)}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Estado del Empeño:</span> <span className="text-gray-900">{articulo.empeño.estado}</span></p>
                  </div>
                </div>
              </Card>

              <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Usuario</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Nombre:</span> <span className="text-gray-900">{articulo.empeño.usuario.nombre_usuario}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Identificación:</span> <span className="text-gray-900">{articulo.empeño.usuario.identificacion}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Correo:</span> <span className="text-gray-900">{articulo.empeño.usuario.correo_usuario}</span></p>
                  </div>
                  <div className="space-y-3">
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Teléfono:</span> <span className="text-gray-900">{articulo.empeño.usuario.telefono_usuario || 'No especificado'}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Dirección:</span> <span className="text-gray-900">{articulo.empeño.usuario.direccion_usuario || 'No especificada'}</span></p>
                  </div>
                </div>
              </Card>

              {articulo.empeño.prestamos && articulo.empeño.prestamos.length > 0 && (
                <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
                  <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información de Préstamos</h2>
                  <div className="space-y-6">
                    {articulo.empeño.prestamos.map((prestamo, index) => (
                      <div key={prestamo.id_prestamo_pk} className="border-b border-gray-100 last:border-0 pb-6 last:pb-0">
                        <h3 className="font-medium text-lg text-blue-600 mb-3">Préstamo #{index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <p className="flex justify-between"><span className="font-medium text-gray-600">ID Préstamo:</span> <span className="text-gray-900">{prestamo.id_prestamo_pk}</span></p>
                            <p className="flex justify-between"><span className="font-medium text-gray-600">Monto:</span> <span className="text-gray-900 font-semibold">{formatCurrency(prestamo.monto_prestamo)}</span></p>
                            <p className="flex justify-between"><span className="font-medium text-gray-600">Interés Mensual:</span> <span className="text-gray-900">{prestamo.interes_mensual}%</span></p>
                          </div>
                          <div className="space-y-3">
                            <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha Inicio:</span> <span className="text-gray-900">{formatDate(prestamo.fecha_inicio)}</span></p>
                            <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha Fin:</span> <span className="text-gray-900">{prestamo.fecha_fin ? formatDate(prestamo.fecha_fin) : 'No definida'}</span></p>
                            <p className="flex justify-between"><span className="font-medium text-gray-600">Estado:</span> <span className="text-gray-900">{prestamo.estado}</span></p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}

          {!articulo.empeño && (
            <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
              <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Estado del Artículo</h2>
              <p className="text-gray-600">Este artículo no está asociado a ningún empeño.</p>
            </Card>
          )}
        </div>

        <ConfirmDialog
          open={confirmChangeEstado.open}
          title="Cambiar Estado del Artículo"
          message={`¿Estás seguro de que quieres cambiar el estado del artículo a "${confirmChangeEstado.newEstado}"?`}
          onConfirm={() => handleChangeEstado(confirmChangeEstado.newEstado)}
          onCancel={() => setConfirmChangeEstado({ open: false, newEstado: null })}
        />
      </div>
    </div>
  );
};

export default ArticuloDetail;