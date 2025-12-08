import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { useAuth } from '../../../contexts/AuthContext';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';

const UserDetail = ({ userId, onClose, onEdit, isModal = false }) => {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const id = userId || paramId;
  const { roles: userRoles } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await userService.getUserById(id);
        setUser(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el usuario');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchUser();
    }
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!user) return <ErrorMessage message="Usuario no encontrado" />;

  const isAdmin = userRoles.includes('Admin');

  const content = (
    <div className={isModal ? "" : "max-w-6xl mx-auto space-y-8"}>
      <div className={isModal ? "" : "bg-white rounded-xl shadow-lg p-8 border border-gray-200"}>
        {!isModal && (
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Detalles del Usuario
              </h1>
              <p className="text-gray-600 mt-2 text-lg">{user.nombre_usuario}</p>
            </div>
            <div className="flex space-x-3">
              {isAdmin && (
                <Button
                  variant="secondary"
                  onClick={() => onEdit ? onEdit() : navigate(`/usuarios/${id}/editar`)}
                  className="transition-all duration-300 hover:scale-105 hover:shadow-md"
                >
                  Editar
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => onClose ? onClose() : navigate('/usuarios')}
                className="transition-all duration-300 hover:scale-105 hover:shadow-md"
              >
                Volver
              </Button>
            </div>
          </div>
        )}

        {isModal && (
           <div className="flex justify-end mb-4">
              {isAdmin && (
                <Button
                  variant="secondary"
                  onClick={onEdit}
                  className="transition-all duration-300 hover:scale-105 hover:shadow-md"
                >
                  Editar Usuario
                </Button>
              )}
           </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-2">Información Personal</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Nombre:</span>
                <span className="text-gray-900">{user.nombre_usuario}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Identificación:</span>
                <span className="text-gray-900">{user.identificacion}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Correo:</span>
                <span className="text-gray-900">{user.correo_usuario}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Teléfono:</span>
                <span className="text-gray-900">{user.telefono_usuario || 'No especificado'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Dirección:</span>
                <span className="text-gray-900">{user.direccion_usuario || 'No especificada'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Estado:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  user.estado === 'activo' ? 'bg-green-100 text-green-800' :
                  user.estado === 'inactivo' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {user.estado}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="font-semibold text-gray-700">Fecha de Creación:</span>
                <span className="text-gray-900">{new Date(user.creado_en).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="font-semibold text-gray-700">Última Actualización:</span>
                <span className="text-gray-900">{new Date(user.fecha_actualizacion).toLocaleDateString()}</span>
              </div>
            </div>
          </Card>

          <Card className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-2">Roles</h2>
            <div className="space-y-4">
              {user.roles && user.roles.length > 0 ? (
                user.roles.map((roleName, index) => (
                  <div key={index} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="font-semibold text-blue-800 text-lg">{roleName}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 italic">No hay roles asignados</p>
              )}
            </div>
          </Card>
        </div>

        <Card className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 p-6 mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-2">Empeños Asociados</h2>
          {user.empeños && user.empeños.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {user.empeños.map((empeno) => (
                <div key={empeno.id_empeno_pk} className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">ID Empeño:</span>
                      <span className="text-gray-900 font-mono">{empeno.id_empeno_pk}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Fecha:</span>
                      <span className="text-gray-900">{new Date(empeno.fecha_empeno).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Valor Total:</span>
                      <span className="text-gray-900 font-semibold">${empeno.valor_total}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Estado:</span>
                      <span className={`px-2 py-1 rounded text-sm font-medium ${
                        empeno.estado === 'activo' ? 'bg-green-100 text-green-800' :
                        empeno.estado === 'completado' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {empeno.estado}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Artículos:</span>
                      <span className="text-gray-900">{empeno.articulos.length}</span>
                    </div>
                    {empeno.prestamos && empeno.prestamos.length > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-700">Préstamos:</span>
                        <span className="text-gray-900 font-semibold">
                          ${empeno.prestamos.reduce((acc, p) => acc + p.monto_prestamo, 0).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic text-center py-8">No hay empeños asociados</p>
          )}
        </Card>
      </div>
    </div>
  );

  if (isModal) return content;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      {content}
    </div>
  );
};

export default UserDetail;