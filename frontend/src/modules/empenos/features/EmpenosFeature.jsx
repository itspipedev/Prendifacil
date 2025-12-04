import { useEmpenos } from '../hooks/useEmpenos';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import PermissionGate from '../../../components/PermissionGate';
import EmpenosFilter from '../components/widgets/EmpenosFilter';
import EmpenosTable from '../components/widgets/EmpenosTable';

const EmpenosFeature = () => {
  const {
    empenos,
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
  } = useEmpenos();

  if (loading) return <LoadingSpinner />;

  // Show UI even if there's an error
  const displayEmpenos = error ? [] : empenos;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
              Gestión de Empeños
            </h1>
            <p className="text-gray-600 mt-2">Administra y supervisa todos los empeños registrados</p>
            {error && (
              <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                ⚠️ {error}
              </div>
            )}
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

        <EmpenosFilter
          searchTerm={searchTerm}
          filters={filters}
          onSearch={handleSearch}
          onFilterChange={handleFilterChange}
        />

        <EmpenosTable
          empenos={displayEmpenos}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={(empeno) => setConfirmDelete({ open: true, empeno })}
        />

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

export default EmpenosFeature;
