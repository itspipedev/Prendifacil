import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { permissionService } from '../services/permissionService';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';

const PermissionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [permission, setPermission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPermission = async () => {
      try {
        const response = await permissionService.getPermissionById(id);
        setPermission(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el permiso');
      } finally {
        setLoading(false);
      }
    };

    fetchPermission();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!permission) return <ErrorMessage message="Permiso no encontrado" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Detalles del Permiso</h1>
              <p className="text-blue-100 mt-2">ID: {permission.id_permiso_pk}</p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate(`/permisos/${id}/editar`)}
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                Editar
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/permisos')}
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                Volver
              </Button>
            </div>
          </div>
        </div>

        <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Información del Permiso</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <p className="flex justify-between"><span className="font-medium text-gray-600">ID Permiso:</span> <span className="text-gray-900">{permission.id_permiso_pk}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-600">Nombre:</span> <span className="text-gray-900">{permission.nombre_permiso}</span></p>
              <p className="flex justify-between"><span className="font-medium text-gray-600">Descripción:</span> <span className="text-gray-900">{permission.descripcion || 'Sin descripción'}</span></p>
            </div>
          </div>
        </Card>

        {permission.roles && permission.roles.length > 0 && (
          <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Roles Asignados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {permission.roles.map((rol) => (
                <div key={rol.id_rol_fk} className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900">{rol.rol.nombre_rol}</p>
                  <p className="text-sm text-gray-600">{rol.rol.descripcion || 'Sin descripción'}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {permission.users && permission.users.length > 0 && (
          <Card className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-3">Usuarios Asignados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {permission.users.map((usuario) => (
                <div key={usuario.id_usuario_fk} className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900">{usuario.usuario.nombre_usuario}</p>
                  <p className="text-sm text-gray-600">{usuario.usuario.identificacion}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PermissionDetail;