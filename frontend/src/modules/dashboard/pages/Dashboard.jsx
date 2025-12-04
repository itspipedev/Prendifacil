import { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import StatsCards from '../components/widgets/StatsCards';
import ModulesGrid from '../components/widgets/ModulesGrid';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await dashboardService.getResumen();
      console.log('Dashboard: Datos recibidos:', response.data);
      setData(response.data);
      if (isRefresh) toast.success('Datos actualizados correctamente');
    } catch (err) {
      console.error('Dashboard: Error al cargar datos:', err);
      setError(err.response?.data?.message || 'Error al cargar los datos del dashboard');
      if (isRefresh) toast.error('Error al actualizar datos');
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    fetchData(true);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  // Show dashboard even if there's an error, just with a warning message
  const displayData = data || {
    total_usuarios: 0,
    total_empenos: 0,
    total_prestamos: 0,
    total_articulos: 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 tracking-tight mb-2">Dashboard</h1>
          <p className="text-gray-600 text-lg">Resumen general del sistema</p>
          {error && (
            <div className="mt-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg">
              ⚠️ {error}
            </div>
          )}
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={refreshing}
            className="mt-4 bg-white hover:bg-gray-50 transition-all duration-300"
          >
            {refreshing ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Actualizando...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Actualizar Datos
              </>
            )}
          </Button>
        </div>

        <StatsCards data={displayData} />

        <ModulesGrid />
      </div>
    </div>
  );
};

export default Dashboard;