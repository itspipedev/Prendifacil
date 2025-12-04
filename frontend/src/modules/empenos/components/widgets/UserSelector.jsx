import { useEffect, useState } from 'react';
import { userService } from '../../../usuarios/services/userService';
import { useAuth } from '../../../../contexts/AuthContext';

const UserSelector = ({ register, errors, setValue, defaultUserId }) => {
  const { user, roles } = useAuth();
  const isAdmin = roles.includes('Admin');
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        if (!user || !user.id) {
          setLoading(false);
          return;
        }

        const response = await userService.getUsers();
        let usuariosData = response.data.usuarios;

        if (!isAdmin) {
          usuariosData = usuariosData.filter(u => u.id_usuario_pk === user.id);
        }
        setUsuarios(usuariosData);

        // Preselect user if not admin or if default provided
        if (!isAdmin && usuariosData.length > 0) {
           setValue('id_usuario_fk', user.id);
        } else if (defaultUserId) {
           setValue('id_usuario_fk', defaultUserId);
        }
      } catch (error) {
        console.error('Error loading users:', error);
        setUsuarios([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsuarios();
  }, [isAdmin, user, setValue, defaultUserId]);

  if (loading) return <div className="animate-pulse h-10 bg-gray-200 rounded"></div>;

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 mb-2">
        Usuario <span className="text-red-500">*</span>
      </label>
      <select
        {...register('id_usuario_fk')}
        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
          errors.id_usuario_fk ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
        } hover:shadow-md`}
      >
        <option value="">Selecciona un usuario</option>
        {usuarios.map((usuario) => (
          <option key={usuario.id_usuario_pk} value={usuario.id_usuario_pk}>
            {usuario.nombre_usuario} - {usuario.identificacion}
          </option>
        ))}
      </select>
      {errors.id_usuario_fk && <p className="mt-2 text-sm text-red-600 font-medium">{errors.id_usuario_fk.message}</p>}
    </div>
  );
};

export default UserSelector;
