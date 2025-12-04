import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { prestamoService } from '../services/prestamoService';
import { useAuth } from '../../../contexts/AuthContext';
import { formatCurrency, formatDate } from '../models/mappers/prestamo.mapper';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import toast from 'react-hot-toast';

const PrestamoDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [prestamo, setPrestamo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const fetchPrestamo = async () => {
      try {
        const response = await prestamoService.getPrestamoById(id);
        setPrestamo(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el préstamo');
      } finally {
        setLoading(false);
      }
    };

    fetchPrestamo();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    if (updatingStatus) return;
    try {
      setUpdatingStatus(true);
      await prestamoService.updatePrestamo(id, { estado: newStatus });
      setPrestamo(prev => ({ ...prev, estado: newStatus }));
      toast.success(`Estado actualizado a ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar estado');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!prestamo) return <ErrorMessage message="Préstamo no encontrado" />;

  const isAdmin = userRoles.includes('Admin');

  const totalInteresesGenerados = prestamo.intereses?.reduce((total, interes) => total + interes.valor_interes, 0) || 0;
  const totalPagado = prestamo.intereses?.filter(i => i.estado === 'pagado').reduce((total, interes) => total + interes.valor_interes, 0) || 0;
  const totalPendiente = totalInteresesGenerados - totalPagado;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg p-8 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              Detalles del Préstamo
            </h1>
            <p className="text-gray-600 mt-2 text-lg">ID: {prestamo.id_prestamo_pk}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={() => navigate(`/empenos/${prestamo.empeño?.id_empeno_pk}`)}
              className="transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              📦 Ver Empeño
            </Button>
            <Button
              variant="info"
              onClick={() => navigate(`/pagos/new?prestamoId=${prestamo.id_prestamo_pk}`)}
              className="transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              💰 Registrar Pago
            </Button>
            {isAdmin && (
              <Button
                variant="secondary"
                onClick={() => navigate(`/prestamos/${id}/editar`)}
                className="transition-all duration-300 hover:shadow-lg hover:scale-105"
              >
                Editar
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/prestamos')}
              className="transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              Volver
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Información del Préstamo</h2>
            <div className="space-y-3">
              <p className="flex justify-between"><span className="font-medium text-gray-700">ID Préstamo:</span> <span className="text-gray-900">{prestamo.id_prestamo_pk}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Monto del Préstamo:</span> <span className="text-gray-900 font-semibold">{formatCurrency(prestamo.monto_prestamo)}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Fecha de Inicio:</span> <span className="text-gray-900">{formatDate(prestamo.fecha_inicio)}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Fecha de Fin:</span> <span className="text-gray-900">{prestamo.fecha_fin ? formatDate(prestamo.fecha_fin) : 'No definida'}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Estado:</span> <span className={`font-semibold ${prestamo.estado === 'pagado' ? 'text-green-600' : prestamo.estado === 'vencido' ? 'text-red-600' : 'text-yellow-600'}`}>{prestamo.estado}</span></p>
              {isAdmin && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-gray-700">Cambiar Estado:</p>
                  <div className="flex gap-2">
                    {prestamo.estado !== 'pagado' && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => handleStatusChange('pagado')}
                        disabled={updatingStatus}
                        className="transition-all duration-300 hover:shadow-lg hover:scale-105"
                      >
                        Marcar como Pagado
                      </Button>
                    )}
                    {prestamo.estado !== 'vencido' && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleStatusChange('vencido')}
                        disabled={updatingStatus}
                        className="transition-all duration-300 hover:shadow-lg hover:scale-105"
                      >
                        Marcar como Vencido
                      </Button>
                    )}
                    {prestamo.estado !== 'pendiente' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleStatusChange('pendiente')}
                        disabled={updatingStatus}
                        className="transition-all duration-300 hover:shadow-lg hover:scale-105"
                      >
                        Marcar como Pendiente
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Resumen de Intereses</h2>
            <div className="space-y-3">
              <p className="flex justify-between"><span className="font-medium text-gray-700">Total Generado:</span> <span className="text-gray-900 font-semibold">{formatCurrency(totalInteresesGenerados)}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Total Pagado:</span> <span className="text-green-600 font-semibold">{formatCurrency(totalPagado)}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Total Pendiente:</span> <span className="text-red-600 font-semibold">{formatCurrency(totalPendiente)}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-700">Número de Cuotas:</span> <span className="text-gray-900">{prestamo.intereses?.length || 0}</span></p>
            </div>
          </Card>
        </div>

        <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Información del Empeño</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <p className="flex justify-between"><span className="font-medium text-gray-700">ID Empeño:</span> <span className="text-gray-900">{prestamo.empeño?.id_empeno_pk}</span></p>
            <p className="flex justify-between"><span className="font-medium text-gray-700">Fecha del Empeño:</span> <span className="text-gray-900">{formatDate(prestamo.empeño?.fecha_empeno)}</span></p>
            <p className="flex justify-between"><span className="font-medium text-gray-700">Valor Total del Empeño:</span> <span className="text-gray-900 font-semibold">{formatCurrency(prestamo.empeño?.valor_total)}</span></p>
            <p className="flex justify-between"><span className="font-medium text-gray-700">Estado del Empeño:</span> <span className="text-gray-900">{prestamo.empeño?.estado}</span></p>
          </div>
        </Card>

        <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Información del Usuario</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <p className="flex justify-between"><span className="font-medium text-gray-700">Nombre:</span> <span className="text-gray-900">{prestamo.empeño?.usuario?.nombre_usuario}</span></p>
            <p className="flex justify-between"><span className="font-medium text-gray-700">Identificación:</span> <span className="text-gray-900">{prestamo.empeño?.usuario?.identificacion}</span></p>
            <p className="flex justify-between"><span className="font-medium text-gray-700">Correo:</span> <span className="text-gray-900">{prestamo.empeño?.usuario?.correo_usuario}</span></p>
            <p className="flex justify-between"><span className="font-medium text-gray-700">Teléfono:</span> <span className="text-gray-900">{prestamo.empeño?.usuario?.telefono_usuario || 'No especificado'}</span></p>
            <p className="flex justify-between md:col-span-2"><span className="font-medium text-gray-700">Dirección:</span> <span className="text-gray-900">{prestamo.empeño?.usuario?.direccion_usuario || 'No especificada'}</span></p>
          </div>
        </Card>

        <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Artículos del Empeño</h2>
          {prestamo.empeño?.articulos && prestamo.empeño.articulos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prestamo.empeño.articulos.map((articulo) => (
                <div key={articulo.id_articulo_pk} className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-300">
                  <p className="flex justify-between mb-2"><span className="font-medium text-gray-700">Nombre:</span> <span className="text-gray-900">{articulo.nombre_articulo}</span></p>
                  <p className="flex justify-between mb-2"><span className="font-medium text-gray-700">Tipo:</span> <span className="text-gray-900">{articulo.tipo_articulo}</span></p>
                  <p className="flex justify-between mb-2"><span className="font-medium text-gray-700">Valor Estimado:</span> <span className="text-gray-900 font-semibold">{formatCurrency(articulo.valor_estimado)}</span></p>
                  <p className="flex justify-between"><span className="font-medium text-gray-700">Estado:</span> <span className="text-gray-900">{articulo.estado}</span></p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No hay artículos asociados</p>
          )}
        </Card>

        <Card className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b border-gray-200 pb-2">Historial de Intereses</h2>
          {prestamo.intereses && prestamo.intereses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto bg-white rounded-lg shadow-sm border border-gray-200">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Mes</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Valor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Fecha Calculada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {prestamo.intereses.map((interes) => (
                    <tr key={interes.id_interes_pk} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{interes.mes_interes}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">{formatCurrency(interes.valor_interes)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          interes.estado === 'pagado' ? 'bg-green-100 text-green-800' :
                          interes.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {interes.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(interes.fecha_calculada)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 italic">No hay intereses generados</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default PrestamoDetail;