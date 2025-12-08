import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { permissionService } from '../services/permissionService';
import Table from '../../../components/ui/Table.jsx';
import SearchBar from '../../../components/ui/SearchBar.jsx';
import Pagination from '../../../components/ui/Pagination.jsx';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import PermissionGate from '../../../components/PermissionGate';
import toast from 'react-hot-toast';

  const PermissionsList = ({ embedded = false, onEdit, onNew }) => {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, permission: null });

  const fetchPermissions = async (page = 1, search = '', isPagination = false) => {
    try {
      if (isPagination) {
        setPaginationLoading(true);
      } else {
        setLoading(true);
      }
      const params = { page, limit: 10 };
      if (search) params.q = search;

      const response = await permissionService.getPermissions(params);
      setPermissions(response.data.permisos);
      setTotalPages(response.data.pagination.pages);
      setCurrentPage(page);
    } catch (err) {
      console.error('Error fetching permissions:', err);
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.message || 'Error al cargar permisos';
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
    fetchPermissions();
  }, []);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchPermissions(1, term);
  };

  const handlePageChange = (page) => {
    fetchPermissions(page, searchTerm, true);
  };

  const handleView = (permission) => {
    navigate(`/permisos/${permission.id_permiso_pk}`);
  };

  const handleEdit = (permission) => {
    if (onEdit) {
      onEdit(permission);
    } else {
      navigate(`/permisos/${permission.id_permiso_pk}/editar`);
    }
  };

  const handleNew = () => {
    if (onNew) {
      onNew();
    } else {
      navigate('/permisos/new');
    }
  };

  const handleDelete = async (permission) => {
    try {
      await permissionService.deletePermission(permission.id_permiso_pk);
      toast.success('Permiso eliminado correctamente');
      fetchPermissions(currentPage, searchTerm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar permiso');
    }
    setConfirmDelete({ open: false, permission: null });
  };

  const columns = [
    { key: 'id_permiso_pk', label: 'ID', sortable: true },
    { key: 'nombre_permiso', label: 'Nombre', sortable: true },
    { key: 'descripcion', label: 'Descripción', sortable: true },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, permission) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(permission)}>
            Ver
          </Button>
          <PermissionGate permission="gestionar_permisos">
            <Button size="sm" variant="secondary" onClick={() => handleEdit(permission)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="gestionar_permisos">
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete({ open: true, permission })}>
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
                Gestión de Permisos
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Administra y supervisa todos los permisos del sistema</p>
            </div>
            <PermissionGate permission="gestionar_permisos">
              <Button
                variant="primary"
                onClick={handleNew}
                className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                Nuevo Permiso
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
          data={permissions}
          columns={columns}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          loading={paginationLoading}
        />
      </div>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Permiso"
        message={`¿Estás seguro de que quieres eliminar el permiso ${confirmDelete.permission?.nombre_permiso}?`}
        onConfirm={() => handleDelete(confirmDelete.permission)}
        onCancel={() => setConfirmDelete({ open: false, permission: null })}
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

export default PermissionsList;