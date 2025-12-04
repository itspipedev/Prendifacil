import { usePrestamos } from '../hooks/usePrestamos';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import PermissionGate from '../../../components/PermissionGate';
import PrestamosFilter from '../components/widgets/PrestamosFilter';
import PrestamosTable from '../components/widgets/PrestamosTable';

const PrestamosFeature = () => {
  const {
    prestamos,
    loading,
    error,
    searchTerm,
    filters,
    currentPage,
    totalPages,
    confirmDelete,
    setConfirmDelete,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handleView,
    handleEdit,
    handleDelete,
    navigate
  } = usePrestamos();

  if (loading) return <LoadingSpinner />;

  const displayPrestamos = error ? [] : prestamos;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg p-8 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              Gestión de Préstamos
            </h1>
            <p className="text-gray-600 mt-2 text-lg">Administra y supervisa todos los préstamos del sistema</p>
            {error && (
              <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                ⚠️ {error}
              </div>
            )}
          </div>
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

        <PrestamosFilter
          searchTerm={searchTerm}
          filters={filters}
          onSearch={handleSearch}
          onFilterChange={handleFilterChange}
        />

        <PrestamosTable
          prestamos={displayPrestamos}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={(prestamo) => setConfirmDelete({ open: true, prestamo })}
        />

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

export default PrestamosFeature;
