import { useIntereses } from '../hooks/useIntereses';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import PermissionGate from '../../../components/PermissionGate';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import ClientHistory from '../components/widgets/ClientHistory';
import InterestsFilter from '../components/widgets/InterestsFilter';
import InterestsTable from '../components/widgets/InterestsTable';

const InterestsFeature = () => {
  const {
    interests,
    filteredInterests,
    loading,
    error,
    selectedMonth,
    summary,
    searchTerm,
    setSearchTerm,
    clientFilter,
    setClientFilter,
    statusFilter,
    setStatusFilter,
    currentPage,
    totalPages,
    confirmDelete,
    setConfirmDelete,
    chartData,
    fetchInterests,
    handleMonthChange,
    handleStatusUpdate,
    handleGenerateReport,
    handleGenerateExcelReport,
    handleDelete,
    navigate
  } = useIntereses();

  if (loading) return <LoadingSpinner />;

  const displayInterests = error ? [] : filteredInterests;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
              Gestión de Intereses
            </h1>
            <p className="text-gray-600 mt-2">Administra y supervisa los intereses del sistema</p>
            {error && (
              <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                Error: {error}
              </div>
            )}
          </div>
          <Button
            onClick={() => navigate('/intereses/nuevo')}
            variant="primary"
            className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            Nuevo Interés
          </Button>
        </div>

        {/* Filters */}
        <InterestsFilter
          selectedMonth={selectedMonth}
          searchTerm={searchTerm}
          clientFilter={clientFilter}
          statusFilter={statusFilter}
          summary={summary}
          chartData={chartData}
          onMonthChange={handleMonthChange}
          onSearchChange={(e) => setSearchTerm(e.target.value)}
          onClientFilterChange={(e) => setClientFilter(e.target.value)}
          onStatusFilterChange={(e) => setStatusFilter(e.target.value)}
          onFilter={() => fetchInterests(selectedMonth, 1, searchTerm, clientFilter, statusFilter)}
          onGenerateReport={handleGenerateReport}
          onGenerateExcelReport={handleGenerateExcelReport}
        />

        {/* Table */}
        <InterestsTable
          interests={displayInterests}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => fetchInterests(selectedMonth, page, searchTerm, clientFilter, statusFilter)}
          onView={(interest) => navigate(`/intereses/${interest.id_interes_pk}`)}
          onEdit={(interest) => navigate(`/intereses/${interest.id_interes_pk}/editar`)}
          onDelete={(interest) => setConfirmDelete({ open: true, interest })}
          onStatusUpdate={handleStatusUpdate}
        />

        {/* Client History */}
        <ClientHistory interests={interests} />
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDelete.open}
        title="Eliminar Interés"
        message={`¿Estás seguro de que quieres eliminar el interés de ${confirmDelete.interest?.empeño?.usuario?.nombre_usuario || 'este usuario'}? Esta acción no se puede deshacer.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete({ open: false, interest: null })}
      />
    </div>
  );
};

export default InterestsFeature;
