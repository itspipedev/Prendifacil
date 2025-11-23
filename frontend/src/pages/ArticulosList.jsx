import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { articuloService } from '../services/articuloService';
import { useAuth } from '../contexts/AuthContext';
import Table from '../components/ui/Table';
import SearchBar from '../components/ui/SearchBar';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import PermissionGate from '../components/PermissionGate';
import toast from 'react-hot-toast';

const ArticulosList = () => {
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [articulos, setArticulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ tipo: '', estado: '', id_empeno: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, articulo: null });

  const isAdmin = userRoles.includes('Admin');

  const fetchArticulos = async (page = 1, search = '', tipo = '', estado = '', id_empeno = '', isPagination = false) => {
    try {
      if (isPagination) {
        setPaginationLoading(true);
      } else {
        setLoading(true);
      }
      const params = { page, limit: 10 };
      if (search) params.tipo = search; // Buscar por tipo
      if (tipo) params.tipo = tipo;
      if (estado) params.estado = estado;
      if (id_empeno) params.id_empeno = id_empeno;

      const response = await articuloService.getArticulos(params);
      setArticulos(response.data.articulos);
      setTotalPages(response.data.pagination.pages);
      setCurrentPage(response.data.pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar artículos');
    } finally {
      if (isPagination) {
        setPaginationLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchArticulos();
  }, []);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchArticulos(1, term, filters.tipo, filters.estado, filters.id_empeno);
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchArticulos(1, searchTerm, newFilters.tipo, newFilters.estado, newFilters.id_empeno);
  };

  const handlePageChange = (page) => {
    fetchArticulos(page, searchTerm, filters.tipo, filters.estado, filters.id_empeno, true);
  };

  const handleView = (articulo) => {
    navigate(`/articulos/${articulo.id_articulo_pk}`);
  };

  const handleEdit = (articulo) => {
    navigate(`/articulos/${articulo.id_articulo_pk}/editar`);
  };

  const handleDelete = async (articulo) => {
    try {
      await articuloService.deleteArticulo(articulo.id_articulo_pk);
      toast.success('Artículo eliminado correctamente');
      fetchArticulos(currentPage, searchTerm, filters.tipo, filters.estado, filters.id_empeno);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar artículo');
    }
    setConfirmDelete({ open: false, articulo: null });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const columns = [
    { key: 'id_articulo_pk', label: 'ID', sortable: true },
    { key: 'nombre_articulo', label: 'Nombre', sortable: true },
    { key: 'tipo_articulo', label: 'Tipo', sortable: true },
    {
      key: 'valor_estimado',
      label: 'Valor Estimado',
      render: (value) => formatCurrency(value),
      sortable: true
    },
    { key: 'estado', label: 'Estado', sortable: true },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (value, articulo) => articulo.empeño?.usuario?.nombre_usuario || 'Sin empeño'
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, articulo) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(articulo)}>
            Ver
          </Button>
          <PermissionGate permission="editar_articulos">
            <Button size="sm" variant="secondary" onClick={() => handleEdit(articulo)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_articulos">
            <Button size="sm" variant="danger" onClick={() => setConfirmDelete({ open: true, articulo })}>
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
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Gestión de Artículos</h1>
              <p className="text-blue-100 mt-2">Administra y visualiza todos los artículos del sistema</p>
            </div>
            <PermissionGate permission="crear_articulos">
              <Button
                variant="primary"
                onClick={() => navigate('/articulos/new')}
                className="bg-white text-blue-600 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-md"
              >
                Nuevo Artículo
              </Button>
            </PermissionGate>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <SearchBar
                placeholder="Buscar por nombre o tipo de artículo"
                onSearch={handleSearch}
                className="w-full"
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <select
                value={filters.tipo}
                onChange={(e) => handleFilterChange('tipo', e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              >
                <option value="">Todos los tipos</option>
                <option value="oro">Oro</option>
                <option value="plata">Plata</option>
                <option value="electrónicos">Electrónicos</option>
                <option value="joyas">Joyas</option>
                <option value="vehículos">Vehículos</option>
              </select>
              <select
                value={filters.estado}
                onChange={(e) => handleFilterChange('estado', e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              >
                <option value="">Todos los estados</option>
                <option value="empeñado">Empeñado</option>
                <option value="retirado">Retirado</option>
                <option value="disponible">Disponible</option>
              </select>
              <input
                type="number"
                placeholder="ID Empeño"
                value={filters.id_empeno}
                onChange={(e) => handleFilterChange('id_empeno', e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-lg shadow-sm border border-gray-200">
            <Table
              data={articulos}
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
          title="Eliminar Artículo"
          message={`¿Estás seguro de que quieres eliminar el artículo "${confirmDelete.articulo?.nombre_articulo}"?`}
          onConfirm={() => handleDelete(confirmDelete.articulo)}
          onCancel={() => setConfirmDelete({ open: false, articulo: null })}
        />
      </div>
    </div>
  );
};

export default ArticulosList;