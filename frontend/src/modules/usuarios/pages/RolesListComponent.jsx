import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { roleService } from '../services/roleService';
import Table from '../../../components/ui/Table.jsx';
import SearchBar from '../../../components/ui/SearchBar.jsx';
import Pagination from '../../../components/ui/Pagination.jsx';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import PermissionGate from '../../../components/PermissionGate';
import toast from 'react-hot-toast';

  const RolesListComponent = ({ embedded = false, onEdit, onNew }) => {
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, role: null });

  const fetchRoles = async (page = 1, search = '', isPagination = false) => {
    try {
      if (isPagination) {
        setPaginationLoading(true);
      } else {
        setLoading(true);
      }
      const params = { page, limit: 10 };
      if (search) params.q = search;

      const response = await roleService.getRoles(params);
      setRoles(response.data.roles);
      setTotalPages(response.data.pagination.pages);
      setCurrentPage(page);
    } catch (err) {
      console.error('Error fetching roles:', err);
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.message || 'Error al cargar roles';
      setError(errorMsg);
    } finally {
      if (isPagination) {
        setPaginationLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchRoles(1, term);
  };

  const handlePageChange = (page) => {
    fetchRoles(page, searchTerm, true);
  };

  const handleView = (role) => {
    navigate(`/roles/${role.id_rol_pk}`);
  };

  const handleEdit = (role) => {
    if (onEdit) {
      onEdit(role);
    } else {
      navigate(`/roles/${role.id_rol_pk}/editar`);
    }
  };

  const handleNew = () => {
    if (onNew) {
      onNew();
    } else {
      navigate('/roles/new');
    }
  };

  const handleDelete = async (role) => {
    try {
      await roleService.deleteRole(role.id_rol_pk);
      toast.success('Rol eliminado correctamente');
      fetchRoles(currentPage, searchTerm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar rol');
    }
    setConfirmDelete({ open: false, role: null });
  };

  const columns = [
    { key: 'id_rol_pk', label: 'ID', sortable: true },
    { key: 'nombre_rol', label: 'Nombre', sortable: true },
    { key: 'descripcion', label: 'Descripción', sortable: true },
    {
      key: 'permisos',
      label: 'Permisos',
      render: (value, role) => (
        <span className="text-sm text-gray-600">
          {role.permisos ? role.permisos.length : 0} permisos
        </span>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, role) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(role)}>
            Ver
          </Button>
          <PermissionGate permission="gestionar_roles">
            <Button size="sm" variant="secondary" onClick={() => handleEdit(role)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="gestionar_roles">
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete({ open: true, role })}>
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const content = (
    <div className={embedded ? "" : "bg-white rounded-xl shadow-lg p-8 border border-gray-200"}>
      <div className="flex justify-between items-center mb-8">
        {!embedded && (
          <>
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Gestión de Roles
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Administra y supervisa todos los roles del sistema</p>
            </div>
            <PermissionGate permission="gestionar_roles">
              <Button
                variant="primary"
                onClick={handleNew}
                className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                Nuevo Rol
              </Button>
            </PermissionGate>
          </>
        )}
      </div>

      <div className="bg-gray-50 rounded-lg p-6 shadow-inner border border-gray-200">
        <div className="flex-1">
          <SearchBar
            placeholder="Buscar por nombre o descripción"
            onSearch={handleSearch}
            className="w-full transition-all duration-300 focus-within:shadow-md"
          />
        </div>
      </div>

      <div className="mt-8">
        <Table
          data={roles}
          columns={columns}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          loading={paginationLoading}
        />
      </div>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Rol"
        message={`¿Estás seguro de que quieres eliminar el rol ${confirmDelete.role?.nombre_rol}?`}
        onConfirm={() => handleDelete(confirmDelete.role)}
        onCancel={() => setConfirmDelete({ open: false, role: null })}
      />
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {content}
      </div>
    </div>
  );
};

export default RolesListComponent;