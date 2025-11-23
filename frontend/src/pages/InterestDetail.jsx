import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interestService } from '../services/interestService';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const InterestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [interest, setInterest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmChangeEstado, setConfirmChangeEstado] = useState({ open: false, newEstado: null });
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const fetchInterest = async () => {
      try {
        const response = await interestService.getInterestById(id);
        setInterest(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el interés');
      } finally {
        setLoading(false);
      }
    };

    fetchInterest();
  }, [id]);

  const handleChangeEstado = async (newEstado) => {
    try {
      await interestService.updateInterestStatus(id, newEstado);
      setInterest({ ...interest, estado: newEstado });
      toast.success(`Estado del interés cambiado a ${newEstado}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cambiar el estado del interés');
    }
    setConfirmChangeEstado({ open: false, newEstado: null });
  };

  const handleDelete = async () => {
    try {
      await interestService.deleteInterest(id);
      toast.success('Interés eliminado correctamente');
      navigate('/intereses');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar el interés');
    }
    setConfirmDelete(false);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!interest) return <ErrorMessage message="Interés no encontrado" />;

  const hasPermission = userRoles.includes('Admin') || userRoles.some(role => role === 'Admin');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO');
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'generado': return 'bg-gray-100 text-gray-800';
      case 'pendiente': return 'bg-yellow-100 text-yellow-800';
      case 'pagado': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Detalles del Interés</h1>
              <p className="text-blue-100 mt-2">ID: {interest.id_interes_pk}</p>
            </div>
            <div className="flex gap-3">
              {hasPermission && (
                <Button
                  variant="secondary"
                  onClick={() => navigate(`/intereses/${id}/editar`)}
                  className="bg-white text-blue-600 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-md"
                >
                  Editar
                </Button>
              )}
              {hasPermission && (
                <Button
                  variant="danger"
                  onClick={() => setConfirmDelete(true)}
                  className="bg-red-600 text-white hover:bg-red-700 transition-all duration-300 transform hover:scale-105 shadow-md"
                >
                  Eliminar
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => navigate('/intereses')}
                className="bg-white text-blue-600 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-md"
              >
                Volver
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Interés</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <p className="flex justify-between"><span className="font-medium text-gray-600">ID Interés:</span> <span className="text-gray-900">{interest.id_interes_pk}</span></p>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Mes de Interés:</span> <span className="text-gray-900">{interest.mes_interes}</span></p>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Valor del Interés:</span> <span className="text-gray-900 font-semibold">{formatCurrency(interest.valor_interes)}</span></p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-600">Estado:</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(interest.estado)}`}>
                      {interest.estado}
                    </span>
                    {hasPermission && interest.estado === 'generado' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmChangeEstado({ open: true, newEstado: 'pendiente' })}
                        className="text-xs"
                      >
                        Marcar Pendiente
                      </Button>
                    )}
                    {hasPermission && interest.estado === 'pendiente' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmChangeEstado({ open: true, newEstado: 'pagado' })}
                        className="text-xs"
                      >
                        Marcar Pagado
                      </Button>
                    )}
                  </div>
                </div>
                <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha de Cálculo:</span> <span className="text-gray-900">{formatDate(interest.fecha_calculada)}</span></p>
              </div>
            </div>
          </Card>

          {interest.prestamo && (
            <>
              <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Préstamo</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <p className="flex justify-between"><span className="font-medium text-gray-600">ID Préstamo:</span> <span className="text-gray-900">{interest.prestamo.id_prestamo_pk}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Monto del Préstamo:</span> <span className="text-gray-900 font-semibold">{formatCurrency(interest.prestamo.monto_prestamo)}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Interés Mensual:</span> <span className="text-gray-900">{interest.prestamo.interes_mensual}%</span></p>
                  </div>
                  <div className="space-y-3">
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha de Inicio:</span> <span className="text-gray-900">{formatDate(interest.prestamo.fecha_inicio)}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha de Fin:</span> <span className="text-gray-900">{interest.prestamo.fecha_fin ? formatDate(interest.prestamo.fecha_fin) : 'No definida'}</span></p>
                    <p className="flex justify-between"><span className="font-medium text-gray-600">Estado del Préstamo:</span> <span className="text-gray-900">{interest.prestamo.estado}</span></p>
                  </div>
                </div>
              </Card>

              {interest.prestamo.empeño && (
                <>
                  <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
                    <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Empeño</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <p className="flex justify-between"><span className="font-medium text-gray-600">ID Empeño:</span> <span className="text-gray-900">{interest.prestamo.empeño.id_empeno_pk}</span></p>
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Fecha del Empeño:</span> <span className="text-gray-900">{formatDate(interest.prestamo.empeño.fecha_empeno)}</span></p>
                      </div>
                      <div className="space-y-3">
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Valor Total del Empeño:</span> <span className="text-gray-900 font-semibold">{formatCurrency(interest.prestamo.empeño.valor_total)}</span></p>
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Estado del Empeño:</span> <span className="text-gray-900">{interest.prestamo.empeño.estado}</span></p>
                      </div>
                    </div>
                  </Card>

                  <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300">
                    <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Usuario</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Nombre:</span> <span className="text-gray-900">{interest.prestamo.empeño.usuario.nombre_usuario}</span></p>
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Identificación:</span> <span className="text-gray-900">{interest.prestamo.empeño.usuario.identificacion}</span></p>
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Correo:</span> <span className="text-gray-900">{interest.prestamo.empeño.usuario.correo_usuario}</span></p>
                      </div>
                      <div className="space-y-3">
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Teléfono:</span> <span className="text-gray-900">{interest.prestamo.empeño.usuario.telefono_usuario || 'No especificado'}</span></p>
                        <p className="flex justify-between"><span className="font-medium text-gray-600">Dirección:</span> <span className="text-gray-900">{interest.prestamo.empeño.usuario.direccion_usuario || 'No especificada'}</span></p>
                      </div>
                    </div>
                  </Card>
                </>
              )}
            </>
          )}
        </div>

        <ConfirmDialog
          open={confirmChangeEstado.open}
          title="Cambiar Estado del Interés"
          message={`¿Estás seguro de que quieres cambiar el estado del interés a "${confirmChangeEstado.newEstado}"?`}
          onConfirm={() => handleChangeEstado(confirmChangeEstado.newEstado)}
          onCancel={() => setConfirmChangeEstado({ open: false, newEstado: null })}
        />

        <ConfirmDialog
          open={confirmDelete}
          title="Eliminar Interés"
          message="¿Estás seguro de que quieres eliminar este interés? Esta acción no se puede deshacer."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      </div>
    </div>
  );
};

export default InterestDetail;