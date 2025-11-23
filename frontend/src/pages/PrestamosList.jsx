import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { prestamoService } from '../services/prestamoService';
import { useAuth } from '../contexts/AuthContext';
import Table from '../components/ui/Table';
import SearchBar from '../components/ui/SearchBar';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import PermissionGate from '../components/PermissionGate';
import toast from 'react-hot-toast';

const PrestamosList = () => {
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ estado: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, prestamo: null });

  const isAdmin = userRoles.includes('Admin');

  const fetchPrestamos = async (page = 1, search = '', estado = '') => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (estado) params.estado = estado;

      const response = await prestamoService.getPrestamos(params);
      setPrestamos(response.data);
      setTotalPages(1); // Simplificado, ajustar si hay paginación en backend
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar préstamos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrestamos();
  }, []);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchPrestamos(1, term, filters.estado);
  };

  const handleFilterChange = (estado) => {
    setFilters({ estado });
    fetchPrestamos(1, searchTerm, estado);
  };

  const handlePageChange = (page) => {
    fetchPrestamos(page, searchTerm, filters.estado);
  };

  const handleView = (prestamo) => {
    navigate(`/prestamos/${prestamo.id_prestamo_pk}`);
  };

  const handleEdit = (prestamo) => {
    navigate(`/prestamos/${prestamo.id_prestamo_pk}/editar`);
  };

  const handleDelete = async (prestamo) => {
    try {
      await prestamoService.deletePrestamo(prestamo.id_prestamo_pk);
      toast.success('Préstamo eliminado correctamente');
      fetchPrestamos(currentPage, searchTerm, filters.estado);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar préstamo');
    }
    setConfirmDelete({ open: false, prestamo: null });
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
    { key: 'id_prestamo_pk', label: 'ID', sortable: true },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (value, prestamo) => prestamo.empeño?.usuario?.nombre_usuario || 'N/A'
    },
    {
      key: 'monto_prestamo',
      label: 'Monto',
      render: (value) => formatCurrency(value),
      sortable: true
    },
    {
      key: 'fecha_inicio',
      label: 'Fecha Inicio',
      render: (value) => formatDate(value)
    },
    {
      key: 'fecha_fin',
      label: 'Fecha Fin',
      render: (value) => value ? formatDate(value) : 'N/A'
    },
    { key: 'estado', label: 'Estado', sortable: true },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, prestamo) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(prestamo)}>
            Ver
          </Button>
          <PermissionGate permission="editar_prestamos">
            <Button size="sm" variant="secondary" onClick={() => handleEdit(prestamo)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_prestamos">
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete({ open: true, prestamo })}>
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg p-8 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className="text-4xl font-bold text-gray-800 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            Gestión de Préstamos
          </h1>
          <PermissionGate permission="crear_prestamos">
            <Button
              variant="primary"
              onClick={() => navigate('/prestamos/new')}
              className="transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              Nuevo Préstamo
            </Button>
          </PermissionGate>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <SearchBar
              placeholder="Buscar por usuario o monto"
              onSearch={handleSearch}
              className="flex-1"
            />
            <select
              value={filters.estado}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
            >
              <option value="">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="pagado">Pagado</option>
              <option value="vencido">Vencido</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <Table
            data={prestamos}
            columns={columns}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>

        <ConfirmDialog
          open={confirmDelete.open}
          title="Eliminar Préstamo"
          message={`¿Estás seguro de que quieres eliminar el préstamo de ${confirmDelete.prestamo?.empeño?.usuario?.nombre_usuario}?`}
          onConfirm={() => handleDelete(confirmDelete.prestamo)}
          onCancel={() => setConfirmDelete({ open: false, prestamo: null })}
        />
      </div>
    </div>
  );
};

export default PrestamosList;