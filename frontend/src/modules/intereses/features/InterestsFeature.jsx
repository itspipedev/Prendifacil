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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="flex justify-between items-center mb-8">
             <div>
               <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                 Gestión de Intereses
               </h1>
               <p className="text-gray-600 mt-2 text-lg">Administra y supervisa los intereses del sistema</p>
               {error && (
                 <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                   ⚠️ {error}
                 </div>
               )}
             </div>
             <PermissionGate permission="gestionar_intereses">
               <Button
                 onClick={() => navigate('/intereses/nuevo')}
                 variant="primary"
                 className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
               >
                 Nuevo Interés
               </Button>
             </PermissionGate>
           </div>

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
        </div>

        <ClientHistory interests={interests} />
      </div>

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
