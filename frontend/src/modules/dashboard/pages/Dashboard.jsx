import { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import { useNavigate } from 'react-router-dom';
import StatsCards from '../components/widgets/StatsCards';
import ModulesGrid from '../components/widgets/ModulesGrid';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await dashboardService.getResumen();
      setData(response.data);
      if (isRefresh) toast.success('Datos actualizados');
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Error al cargar datos');
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(), 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <LoadingSpinner />;

  const displayData = data || {
    total_usuarios: 0,
    total_empenos: 0,
    total_prestamos: 0,
    total_articulos: 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Panel de Control
            </h1>
            <p className="text-gray-500 mt-1 text-lg">Bienvenido al sistema de gestión Prendifácil</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="hover:bg-blue-50 border-blue-200 text-blue-600"
            >
              {refreshing ? <LoadingSpinner size="sm" /> : 'Actualizar'}
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/empenos', { state: { openCreateModal: true } })}
              className="shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all hover:-translate-y-0.5"
            >
              Nuevo Empeño
            </Button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="animate-fade-in-up">
          <StatsCards data={displayData} />
        </div>

        {/* Quick Actions & Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Modules Grid */}
          <div className="lg:col-span-2 space-y-6">
            <ModulesGrid />
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Acciones Rápidas</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => navigate('/pagos/new')}
                  className="w-full flex items-center p-3 rounded-lg hover:bg-green-50 text-left transition-colors group border border-transparent hover:border-green-100"
                >
                  <div className="p-2 bg-green-100 rounded-lg text-green-600 group-hover:bg-green-200 transition-colors font-bold">
                    $
                  </div>
                  <div className="ml-3">
                    <p className="font-semibold text-gray-700">Registrar Pago</p>
                    <p className="text-xs text-gray-500">Ingresar nuevo pago</p>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/usuarios/new')}
                  className="w-full flex items-center p-3 rounded-lg hover:bg-blue-50 text-left transition-colors group border border-transparent hover:border-blue-100"
                >
                  <div className="p-2 bg-blue-100 rounded-lg text-blue-600 group-hover:bg-blue-200 transition-colors font-bold">
                    +
                  </div>
                  <div className="ml-3">
                    <p className="font-semibold text-gray-700">Nuevo Cliente</p>
                    <p className="text-xs text-gray-500">Registrar usuario</p>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/reportes')}
                  className="w-full flex items-center p-3 rounded-lg hover:bg-purple-50 text-left transition-colors group border border-transparent hover:border-purple-100"
                >
                  <div className="p-2 bg-purple-100 rounded-lg text-purple-600 group-hover:bg-purple-200 transition-colors font-bold">
                    %
                  </div>
                  <div className="ml-3">
                    <p className="font-semibold text-gray-700">Ver Reportes</p>
                    <p className="text-xs text-gray-500">Consultar estadísticas</p>
                  </div>
                </button>
              </div>
            </div>

            {/* System Status Card */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4">Estado del Sistema</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Conexión</span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-medium">En línea</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Versión</span>
                  <span className="text-sm font-mono text-gray-400">v1.0.0</span>
                </div>
                <div className="pt-4 border-t border-gray-700">
                  <p className="text-xs text-gray-400 text-center">
                    © 2025 Prendifácil System
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;