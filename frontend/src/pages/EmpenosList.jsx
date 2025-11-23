import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { empenoService } from '../services/empenoService';
import { useAuth } from '../contexts/AuthContext';
import Table from '../components/ui/Table';
import SearchBar from '../components/ui/SearchBar';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import PermissionGate from '../components/PermissionGate';
import toast from 'react-hot-toast';

const EmpenosList = () => {
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [empenos, setEmpenos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ estado: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, empeno: null });

  const isAdmin = userRoles.includes('Admin');

  const fetchEmpenos = async (page = 1, search = '', estado = '') => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (estado) params.estado = estado;

      const response = await empenoService.getEmpenos(params);
      setEmpenos(response.data);
      setTotalPages(1); // Simplificado, ajustar si hay paginación en backend
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar empeños');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmpenos();
  }, []);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchEmpenos(1, term, filters.estado);
  };

  const handleFilterChange = (estado) => {
    setFilters({ estado });
    fetchEmpenos(1, searchTerm, estado);
  };

  const handlePageChange = (page) => {
    fetchEmpenos(page, searchTerm, filters.estado);
  };

  const handleView = (empeno) => {
    navigate(`/empenos/${empeno.id_empeno_pk}`);
  };

  const handleEdit = (empeno) => {
    navigate(`/empenos/${empeno.id_empeno_pk}/editar`);
  };

  const handleDelete = async (empeno) => {
    try {
      await empenoService.deleteEmpeno(empeno.id_empeno_pk);
      toast.success('Empeño eliminado correctamente');
      fetchEmpenos(currentPage, searchTerm, filters.estado);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar empeño');
    }
    setConfirmDelete({ open: false, empeno: null });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO');
  };

  const columns = [
    { key: 'id_empeno_pk', label: 'ID', sortable: true },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (value, empeno) => empeno.usuario?.nombre_usuario || 'N/A'
    },
    {
      key: 'valor_total',
      label: 'Valor Total',
      render: (value) => formatCurrency(value),
      sortable: true
    },
    {
      key: 'fecha_empeno',
      label: 'Fecha Empeño',
      render: (value) => formatDate(value)
    },
    {
      key: 'articulos_count',
      label: 'Artículos',
      render: (value, empeno) => empeno.articulos?.length || 0
    },
    {
      key: 'prestamo',
      label: 'Préstamos',
      render: (value, empeno) => empeno.prestamos && empeno.prestamos.length > 0 ? `${empeno.prestamos.length} préstamo(s)` : 'No'
    },
    { key: 'estado', label: 'Estado', sortable: true },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, empeno) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleView(empeno)}
            className="hover:scale-105 transition-transform duration-200"
          >
            Ver
          </Button>
          <PermissionGate permission="editar_empenos">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleEdit(empeno)}
              className="hover:scale-105 transition-transform duration-200"
            >
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_empenos">
            <Button
              size="sm"
              variant="danger"
              onClick={() => setConfirmDelete({ open: true, empeno })}
              className="hover:scale-105 transition-transform duration-200"
            >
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
              Gestión de Empeños
            </h1>
            <p className="text-gray-600 mt-2">Administra y supervisa todos los empeños registrados</p>
          </div>
          <PermissionGate permission="crear_empenos">
            <Button
              variant="primary"
              onClick={() => navigate('/empenos/new')}
              className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              Nuevo Empeño
            </Button>
          </PermissionGate>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
          <div className="flex flex-col lg:flex-row gap-4">
            <SearchBar
              placeholder="Buscar por usuario o ID"
              onSearch={handleSearch}
              className="flex-1"
            />
            <div className="flex flex-col sm:flex-row gap-4 lg:w-64">
              <select
                value={filters.estado}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
              >
                <option value="">Todos los estados</option>
                <option value="activo">Activo</option>
                <option value="completado">Completado</option>
                <option value="vencido">Vencido</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
          <Table
            data={empenos}
            columns={columns}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            className="shadow-none border-none"
          />
        </div>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Empeño"
        message={`¿Estás seguro de que quieres eliminar el empeño de ${confirmDelete.empeno?.usuario?.nombre_usuario}?`}
        onConfirm={() => handleDelete(confirmDelete.empeno)}
        onCancel={() => setConfirmDelete({ open: false, empeno: null })}
      />
      </div>
    </div>
  );
};

export default EmpenosList;