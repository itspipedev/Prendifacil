import { useState } from 'react';
import { interestService } from '../../services/interestService';
import { formatCurrency, formatDate } from '../../models/mappers/interest.mapper';
import Table from '../../../../components/ui/Table';
import Button from '../../../../components/ui/Button';
import Badge from '../../../../components/ui/Badge';
import toast from 'react-hot-toast';

const ClientHistory = ({ interests }) => {
  const [selectedClient, setSelectedClient] = useState('');
  const [clientHistory, setClientHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchClientHistory = async () => {
    if (!selectedClient) {
      toast.error('Selecciona un cliente');
      return;
    }

    try {
      setLoading(true);
      const response = await interestService.getInterestsByClient(selectedClient);
      setClientHistory(response.data || []);
      if (!response.data || response.data.length === 0) {
        toast.info('No hay historial de intereses para este cliente');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cargar historial del cliente');
      setClientHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const uniqueClients = interests
    .map(i => i.empeño?.usuario)
    .filter(u => u)
    .filter((user, index, self) => 
      index === self.findIndex((t) => t.id_usuario_pk === user.id_usuario_pk)
    );

  if (uniqueClients.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
          <span className="text-xl font-bold">H</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Historial por Cliente</h2>
          <p className="text-sm text-gray-500">Consulta el histórico detallado de un cliente específico</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
        <select
          value={selectedClient}
          onChange={(e) => setSelectedClient(e.target.value)}
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white transition-all"
        >
          <option value="">Selecciona un cliente...</option>
          {uniqueClients.map((user) => (
            <option key={user.id_usuario_pk} value={user.id_usuario_pk}>
              {user.nombre_usuario} - {user.identificacion}
            </option>
          ))}
        </select>
        <Button
          onClick={fetchClientHistory}
          disabled={loading || !selectedClient}
          variant="primary"
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          {loading ? 'Buscando...' : 'Consultar Historial'}
        </Button>
      </div>

      {clientHistory.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <Table
            data={clientHistory}
            columns={[
              { key: 'mes_interes', label: 'Mes', render: (val) => <span className="font-medium text-gray-700">{val}</span> },
              { key: 'valor_interes', label: 'Valor', render: (value) => <span className="font-bold text-gray-900">{formatCurrency(value)}</span> },
              { 
                key: 'estado', 
                label: 'Estado',
                render: (value) => {
                  const variants = {
                    generado: 'info',
                    pendiente: 'warning',
                    pagado: 'success'
                  };
                  return <Badge variant={variants[value] || 'secondary'}>{value}</Badge>;
                }
              },
              { key: 'fecha_calculada', label: 'Fecha', render: (value) => <span className="text-gray-500 text-sm">{value ? formatDate(value) : 'N/A'}</span> },
            ]}
          />
        </div>
      )}
    </div>
  );
};

export default ClientHistory;
