import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { userService } from '../../../usuarios/services/userService';
import { prestamoService } from '../../../prestamos/services/prestamoService';
import toast from 'react-hot-toast';

const PrestamoSelector = ({ register, errors, setValue, preselectedPrestamoId }) => {
  const [usuarios, setUsuarios] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const usersRes = await userService.getUsers();
        setUsuarios(usersRes.data.usuarios || []);
        
        if (preselectedPrestamoId) {
            const prestamosRes = await prestamoService.getAllPrestamos();
            const pendientes = prestamosRes.data.filter(p => p.estado === 'pendiente');
            setPrestamos(pendientes);
        }
      } catch (err) {
        console.error("Error loading data", err);
        // Silently fail if not authenticated
        setUsuarios([]);
        setPrestamos([]);
      }
    };
    loadInitialData();
  }, [preselectedPrestamoId]);

  const handleUserChange = async (userId) => {
    setSelectedUser(userId);
    if (!userId) {
        setPrestamos([]);
        return;
    }
    try {
        setLoading(true);
        const response = await prestamoService.getAllPrestamos();
        const userPrestamos = response.data.filter(p => 
            p.empeño.id_usuario_fk === parseInt(userId) && p.estado === 'pendiente'
        );
        setPrestamos(userPrestamos);
    } catch (err) {
        toast.error("Error al cargar préstamos del usuario");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {!preselectedPrestamoId && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Usuario</label>
            <select 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                onChange={(e) => handleUserChange(e.target.value)}
                value={selectedUser}
            >
                <option value="">Seleccione un usuario</option>
                {usuarios.map(u => (
                    <option key={u.id_usuario_pk} value={u.id_usuario_pk}>
                        {u.nombre_usuario} - {u.identificacion}
                    </option>
                ))}
            </select>
          </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Préstamo</label>
        <select 
            {...register('id_prestamo_fk')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            disabled={loading}
        >
            <option value="">Seleccione un préstamo</option>
            {prestamos.map(p => (
                <option key={p.id_prestamo_pk} value={p.id_prestamo_pk}>
                    ID: {p.id_prestamo_pk} - Monto: ${p.monto_prestamo} - Fecha: {new Date(p.fecha_inicio).toLocaleDateString()}
                </option>
            ))}
        </select>
        {errors.id_prestamo_fk && <p className="text-red-500 text-sm mt-1">{errors.id_prestamo_fk.message}</p>}
      </div>
    </div>
  );
};

PrestamoSelector.propTypes = {
  register: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
  setValue: PropTypes.func,
  preselectedPrestamoId: PropTypes.number,
};

export default PrestamoSelector;
