import { useArticulos } from '../hooks/useArticulos';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import PermissionGate from '../../../components/PermissionGate';
import ArticulosFilter from '../components/widgets/ArticulosFilter';
import ArticulosTable from '../components/widgets/ArticulosTable';

const ArticulosFeature = () => {
  const {
    articulos,
    loading,
    error,
    searchTerm,
    filters,
    currentPage,
    totalPages,
    paginationLoading,
    confirmDelete,
    setConfirmDelete,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handleView,
    handleEdit,
    handleDelete,
    navigate
  } = useArticulos();

  if (loading) return <LoadingSpinner />;

  const displayArticulos = error ? [] : articulos;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Gestión de Artículos
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Administra y supervisa todos los artículos empeñados</p>
              {error && (
                <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                  ⚠️ {error}
                </div>
              )}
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
          <ArticulosFilter
            searchTerm={searchTerm}
            filters={filters}
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
          />

          <ArticulosTable
            articulos={displayArticulos}
            currentPage={currentPage}
            totalPages={totalPages}
            paginationLoading={paginationLoading}
            onPageChange={handlePageChange}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={(articulo) => setConfirmDelete({ open: true, articulo })}
          />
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

export default ArticulosFeature;
