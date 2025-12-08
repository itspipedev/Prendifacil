import { useState, useEffect } from 'react';
import Modal from '../../../../components/ui/Modal';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { empenoService } from '../../services/empenoService';
import toast from 'react-hot-toast';

// Tabs
import GeneralTab from './tabs/GeneralTab';
import ArticulosTab from './tabs/ArticulosTab';
import PrestamosTab from './tabs/PrestamosTab';
import PagosTab from './tabs/PagosTab';

const EmpenoDetailModal = ({ isOpen, onClose, empeno: initialEmpeno, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [empeno, setEmpeno] = useState(initialEmpeno);
  const [loading, setLoading] = useState(false);

  // Update empeno when initialEmpeno changes
  useEffect(() => {
    if (initialEmpeno) {
      setEmpeno(initialEmpeno);
    }
  }, [initialEmpeno]);

  // Fetch fresh empeño data
  const fetchEmpeno = async () => {
    if (!empeno?.id_empeno_pk) return;
    
    try {
      setLoading(true);
      const response = await empenoService.getEmpenoById(empeno.id_empeno_pk);
      setEmpeno(response.data);
    } catch (error) {
      console.error('Error fetching empeño:', error);
      toast.error('Error al cargar datos del empeño');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && empeno?.id_empeno_pk) {
      fetchEmpeno();
    }
  }, [isOpen]);

  // Calculate totals
  const avaluoTotal = empeno?.articulos?.reduce((sum, art) => sum + (parseFloat(art.valor_estimado) || 0), 0) || 0;
  const montoPrestado = empeno?.prestamos?.reduce((sum, p) => sum + (parseFloat(p.monto_prestamo) || 0), 0) || 0;
  const disponible = avaluoTotal - montoPrestado;

  const handleSuccess = () => {
    fetchEmpeno();
    if (onSuccess) onSuccess();
  };

  if (!empeno) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Gestionar Empeño #${empeno.id_empeno_pk}`}
      size="xl"
    >
      <div className="max-h-[80vh] overflow-y-auto custom-scrollbar">
        {/* Compact Summary Cards */}
        <div className="grid grid-cols-4 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-600 mb-1">Avalúo</p>
            <p className="text-lg font-bold text-blue-600">
              ${avaluoTotal > 0 ? (avaluoTotal / 1000).toFixed(0) + 'K' : '0'}
            </p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg border border-green-200">
            <p className="text-xs text-gray-600 mb-1">Prestado</p>
            <p className="text-lg font-bold text-green-600">
              ${montoPrestado > 0 ? (montoPrestado / 1000).toFixed(0) + 'K' : '0'}
            </p>
          </div>
          <div className={`p-3 rounded-lg border ${disponible < 0 ? 'bg-red-50 border-red-200' : 'bg-purple-50 border-purple-200'}`}>
            <p className="text-xs text-gray-600 mb-1">Disponible</p>
            <p className={`text-lg font-bold ${disponible < 0 ? 'text-red-600' : 'text-purple-600'}`}>
              ${disponible < 0 ? '0' : (disponible / 1000).toFixed(0) + 'K'}
            </p>
            {disponible < 0 && (
              <p className="text-xs text-red-500 mt-1">Sobreprestado</p>
            )}
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <p className="text-xs text-gray-600 mb-1">Estado</p>
            <p className={`text-lg font-bold ${empeno.estado === 'activo' ? 'text-green-600' : 'text-gray-600'}`}>
              {empeno.estado}
            </p>
          </div>
        </div>

        {/* Compact Tabs */}
        <div className="border-b border-gray-200 mb-4">
          <div className="flex space-x-2 px-2">
            <button
              className={`pb-2 px-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === 'general'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('general')}
            >
              General
            </button>
            <button
              className={`pb-2 px-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === 'articulos'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('articulos')}
            >
              Artículos ({empeno.articulos?.length || 0})
            </button>
            <button
              className={`pb-2 px-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === 'prestamos'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('prestamos')}
            >
              Préstamos ({empeno.prestamos?.length || 0})
            </button>
            <button
              className={`pb-2 px-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === 'pagos'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('pagos')}
            >
              Pagos
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="px-2 pb-2">
            {activeTab === 'general' && (
              <GeneralTab empeno={empeno} onSuccess={handleSuccess} onClose={onClose} />
            )}
            {activeTab === 'articulos' && (
              <ArticulosTab empeno={empeno} onSuccess={handleSuccess} />
            )}
            {activeTab === 'prestamos' && (
              <PrestamosTab empeno={empeno} disponible={disponible} onSuccess={handleSuccess} />
            )}
            {activeTab === 'pagos' && (
              <PagosTab empeno={empeno} onSuccess={handleSuccess} />
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default EmpenoDetailModal;
