import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import Table from '../components/ui/Table';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import PermissionGate from '../components/PermissionGate';
import toast from 'react-hot-toast';

const UsersList = () => {
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ estado: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, user: null });
  const [changeRolesModal, setChangeRolesModal] = useState({ open: false, user: null });
  const [availableRoles, setAvailableRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);

  const isAdmin = userRoles.includes('Admin');

  const fetchUsers = async (page = 1, search = '', estado = '', isPagination = false) => {
    try {
      if (isPagination) {
        setPaginationLoading(true);
      } else {
        setLoading(true);
      }
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (estado) params.estado = estado;

      const response = await userService.getUsers(params);
      setUsers(response.data.usuarios);
      setTotalPages(response.data.pagination.pages);
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar usuarios');
    } finally {
      if (isPagination) {
        setPaginationLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await userService.getRoles();
      setAvailableRoles(response.data);
    } catch (err) {
      console.error('Error al cargar roles:', err);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchUsers(1, term, filters.estado);
  };

  const handleFilterChange = (estado) => {
    setFilters({ estado });
    fetchUsers(1, searchTerm, estado);
  };

  const handlePageChange = (page) => {
    fetchUsers(page, searchTerm, filters.estado, true);
  };

  const handleView = (user) => {
    navigate(`/usuarios/${user.id_usuario_pk}`);
  };

  const handleEdit = (user) => {
    navigate(`/usuarios/${user.id_usuario_pk}/editar`);
  };

  const handleDelete = async (user) => {
    try {
      await userService.deleteUser(user.id_usuario_pk);
      toast.success('Usuario eliminado correctamente');
      fetchUsers(currentPage, searchTerm, filters.estado);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar usuario');
    }
    setConfirmDelete({ open: false, user: null });
  };

  const handleChangeRoles = (user) => {
    setSelectedRoles(user.roles ? user.roles.map(r => r.id_rol_fk) : []);
    setChangeRolesModal({ open: true, user });
  };

  const handleRoleToggle = (roleId) => {
    setSelectedRoles(prev =>
      prev.includes(roleId)
        ? prev.filter(id => id !== roleId)
        : [...prev, roleId]
    );
  };

  const handleSaveRoles = async () => {
    try {
      await userService.updateUserRoles(changeRolesModal.user.id_usuario_pk, selectedRoles);
      toast.success('Roles actualizados correctamente');
      fetchUsers(currentPage, searchTerm, filters.estado);
      setChangeRolesModal({ open: false, user: null });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar roles');
    }
  };

  const columns = [
    { key: 'id_usuario_pk', label: 'ID', sortable: true },
    { key: 'nombre_usuario', label: 'Nombre', sortable: true },
    { key: 'identificacion', label: 'Identificación', sortable: true },
    { key: 'correo_usuario', label: 'Correo', sortable: true },
    { key: 'estado', label: 'Estado', sortable: true },
    {
      key: 'permisos',
      label: 'Permisos Extra',
      render: (value, user) => (
        <div className="text-sm">
          {user.permissions && user.permissions.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {user.permissions.slice(0, 2).map(p => (
                <span key={p.id_permiso_fk} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  {p.permiso.nombre_permiso}
                </span>
              ))}
              {user.permissions.length > 2 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                  +{user.permissions.length - 2} más
                </span>
              )}
            </div>
          ) : (
            <span className="text-gray-400 text-xs">Ninguno</span>
          )}
        </div>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, user) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(user)}>
            Ver
          </Button>
          <PermissionGate permission="gestionar_roles">
            <Button size="sm" variant="info" onClick={() => handleChangeRoles(user)}>
              Roles
            </Button>
          </PermissionGate>
          <PermissionGate permission="editar_usuarios">
            <Button size="sm" variant="secondary" onClick={() => handleEdit(user)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_usuarios">
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete({ open: true, user })}>
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Gestión de Usuarios
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Administra y supervisa todos los usuarios del sistema</p>
            </div>
            <PermissionGate permission="crear_usuarios">
              <Button
                variant="primary"
                onClick={() => navigate('/usuarios/new')}
                className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                Nuevo Usuario
              </Button>
            </PermissionGate>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 shadow-inner border border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <SearchBar
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onSearch={handleSearch}
                  placeholder="Buscar por nombre o identificación"
                  className="w-full transition-all duration-300 focus-within:shadow-md"
                />
              </div>
              <div className="sm:w-48">
                <select
                  value={filters.estado}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-gray-400 shadow-sm"
                >
                  <option value="">Todos los estados</option>
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                  <option value="suspendido">Suspendido</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <Table
              data={users}
              columns={columns}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              loading={paginationLoading}
            />
          </div>
        </div>

        <ConfirmDialog
          open={confirmDelete.open}
          title="Eliminar Usuario"
          message={`¿Estás seguro de que quieres eliminar al usuario ${confirmDelete.user?.nombre_usuario}?`}
          onConfirm={() => handleDelete(confirmDelete.user)}
          onCancel={() => setConfirmDelete({ open: false, user: null })}
        />

        {/* Modal para cambiar roles */}
        {changeRolesModal.open && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-xl font-bold mb-4">
                Cambiar Roles - {changeRolesModal.user?.nombre_usuario}
              </h3>
              <div className="space-y-3 mb-6">
                {availableRoles.map(role => (
                  <label key={role.id_rol_pk} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role.id_rol_pk)}
                      onChange={() => handleRoleToggle(role.id_rol_pk)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <span className="ml-3 text-gray-700 font-medium">{role.nombre_rol}</span>
                    {role.descripcion && (
                      <span className="ml-2 text-sm text-gray-500">({role.descripcion})</span>
                    )}
                  </label>
                ))}
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setChangeRolesModal({ open: false, user: null })}
                >
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSaveRoles}
                >
                  Guardar Cambios
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersList;