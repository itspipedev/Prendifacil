import { usePagos } from '../hooks/usePagos';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import Card from '../../../components/ui/Card.jsx';
import PagosTable from '../components/widgets/PagosTable';

const PagosFeature = () => {
  const {
    pagos,
    loading,
    error,
    navigate
  } = usePagos();

  if (loading) return <LoadingSpinner />;

  const displayPagos = error ? [] : pagos;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
              Pagos
            </h1>
            <p className="text-gray-600 mt-2">Historial de pagos realizados</p>
            {error && (
              <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                ⚠️ {error}
              </div>
            )}
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/pagos/new')}
            className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            Registrar Pago
          </Button>
        </div>

        <Card className="bg-white shadow-xl border border-gray-100">
          <PagosTable pagos={displayPagos} />
        </Card>
      </div>
    </div>
  );
};

export default PagosFeature;
