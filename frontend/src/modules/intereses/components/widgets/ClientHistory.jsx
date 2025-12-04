import { useState } from 'react';
import { interestService } from '../../services/interestService';
import { formatCurrency, formatDate } from '../../models/mappers/interest.mapper';
import Table from '../../../../components/ui/Table';
import Button from '../../../../components/ui/Button';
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
      setClientHistory(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cargar historial del cliente');
      setClientHistory([]);
    } finally {
      setLoading(false);
    }
  };

  // Extract unique clients from the interests list for the dropdown
  // Note: Ideally this should come from a separate API call if the list is paginated, 
  // but for now we use the provided interests list as per original code logic or improve it.
  // Actually, the original code used 'interests' state which might be just the current page.
  // A better approach is to use the user service to search, but let's stick to the original logic for now to minimize risk,
  // or just filter unique clients from the passed props.
  
  const uniqueClients = interests
    .map(i => i.empeño?.usuario)
    .filter(u => u)
    .filter((user, index, self) => 
      index === self.findIndex((t) => t.id_usuario_pk === user.id_usuario_pk)
    );

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Historial de Intereses por Cliente</h2>
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <select
          value={selectedClient}
          onChange={(e) => setSelectedClient(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
        >
          <option value="">Selecciona un cliente</option>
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
        >
          {loading ? 'Cargando...' : 'Buscar Historial'}
        </Button>
      </div>

      {clientHistory.length > 0 && (
        <Table
          data={clientHistory}
          columns={[
            { key: 'mes_interes', label: 'Mes' },
            { key: 'valor_interes', label: 'Valor', render: (value) => formatCurrency(value) },
            { key: 'estado', label: 'Estado' },
            { key: 'fecha_calculada', label: 'Fecha Cálculo', render: (value) => value ? formatDate(value) : 'N/A' },
          ]}
        />
      )}
    </div>
  );
};

export default ClientHistory;
