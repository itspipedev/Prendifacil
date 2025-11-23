import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interestService } from '../services/interestService';
import { reportService } from '../services/reportService';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import SearchBar from '../components/ui/SearchBar';
import PermissionGate from '../components/PermissionGate';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

const InterestsList = () => {
  const navigate = useNavigate();
  const [interests, setInterests] = useState([]);
  const [filteredInterests, setFilteredInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [summary, setSummary] = useState({ total: 0, count: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, interest: null });
  const [chartData, setChartData] = useState([]);
  const [clientHistory, setClientHistory] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [loadingClientHistory, setLoadingClientHistory] = useState(false);

  const fetchInterests = async (month, page = 1, search = '', client = '', status = '') => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (client) params.cliente = client;
      if (status) params.estado = status;

      const [interestsRes, chartRes] = await Promise.all([
        interestService.getInterestsByMonth(month, params),
        reportService.getIngresosMensuales(new Date(month + '-01').getFullYear())
      ]);

      const interestsData = interestsRes.data.intereses || [];
      setInterests(interestsData);
      setFilteredInterests(interestsData);
      setTotalPages(interestsRes.data.pagination?.pages || 1);
      setCurrentPage(interestsRes.data.pagination?.page || 1);
      setSummary({
        total: interestsRes.data.total_intereses || 0,
        count: interestsRes.data.cantidad_intereses || 0
      });

      // Preparar datos para el gráfico
      setChartData(chartRes.data.ingresos_mensuales || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar intereses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterests(selectedMonth);
  }, [selectedMonth]);

  useEffect(() => {
    fetchInterests(selectedMonth);
  }, [selectedMonth]);

  const handleMonthChange = (month) => {
    setSelectedMonth(month);
  };

  const handleStatusUpdate = async (interest, newStatus) => {
    try {
      await interestService.updateInterestStatus(interest.id_interes_pk, newStatus);
      toast.success('Estado actualizado correctamente');
      fetchInterests(selectedMonth);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar estado');
    }
  };

  const handleCalculateInterests = async () => {
    try {
      const response = await interestService.calculateAutomaticInterests(selectedMonth);
      toast.success(`Intereses calculados: ${response.data.creados} creados`);
      fetchInterests(selectedMonth);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al calcular intereses');
    }
  };

  const handleGenerateReport = () => {
    if (chartData.length === 0) {
      toast.error('No hay datos para generar el reporte');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Reporte de Intereses Mensuales', 20, 20);
    doc.setFontSize(12);
    doc.text(`Mes seleccionado: ${selectedMonth}`, 20, 35);
    doc.text(`Total intereses del mes: $${summary.total.toLocaleString()}`, 20, 45);
    doc.text(`Cantidad de intereses: ${summary.count}`, 20, 55);

    let y = 70;
    doc.setFontSize(10);
    doc.text('Datos mensuales:', 20, y);
    y += 10;

    chartData.forEach((item) => {
      doc.text(`${item.mes}: $${item.total_ingresos?.toLocaleString() || 0}`, 20, y);
      y += 8;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`reporte_intereses_${selectedMonth}.pdf`);
    toast.success('Reporte PDF descargado correctamente');
  };

  const handleGenerateExcelReport = () => {
    if (filteredInterests.length === 0) {
      toast.error('No hay datos para exportar');
      return;
    }

    const excelData = filteredInterests.map((interest) => ({
      'ID': interest.id_interes_pk,
      'Cliente': interest.prestamo?.empeño?.usuario?.nombre_usuario || 'N/A',
      'Identificación': interest.prestamo?.empeño?.usuario?.identificacion || 'N/A',
      'Mes': interest.mes_interes,
      'Valor': interest.valor_interes,
      'Estado': interest.estado,
      'Fecha Cálculo': interest.fecha_calculada ? new Date(interest.fecha_calculada).toLocaleDateString() : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Intereses');

    XLSX.writeFile(wb, `intereses_${selectedMonth}.xlsx`);
    toast.success('Reporte Excel descargado correctamente');
  };

  const fetchClientHistory = async () => {
    if (!selectedClient) {
      toast.error('Selecciona un cliente');
      return;
    }

    try {
      setLoadingClientHistory(true);
      const response = await interestService.getInterestsByClient(selectedClient);
      setClientHistory(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cargar historial del cliente');
      setClientHistory([]);
    } finally {
      setLoadingClientHistory(false);
    }
  };

  const handleDelete = async () => {
    try {
      await interestService.deleteInterest(confirmDelete.interest.id_interes_pk);
      toast.success('Interés eliminado correctamente');
      fetchInterests(selectedMonth);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar el interés');
    }
    setConfirmDelete({ open: false, interest: null });
  };

  const columns = [
    { key: 'id_interes_pk', label: 'ID', sortable: true },
    {
      key: 'empeño.usuario.nombre_usuario',
      label: 'Cliente',
      render: (value, interest) => interest.empeño?.usuario?.nombre_usuario || 'N/A'
    },
    {
      key: 'empeño.usuario.identificacion',
      label: 'Identificación',
      render: (value, interest) => interest.empeño?.usuario?.identificacion || 'N/A'
    },
    { key: 'mes_interes', label: 'Mes', sortable: true },
    {
      key: 'valor_interes',
      label: 'Valor',
      sortable: true,
      render: (value) => `$${value?.toLocaleString() || 0}`
    },
    { key: 'estado', label: 'Estado', sortable: true },
    {
      key: 'fecha_calculada',
      label: 'Fecha Cálculo',
      render: (value) => value ? new Date(value).toLocaleDateString() : 'N/A'
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, interest) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/intereses/${interest.id_interes_pk}`)}
            className="text-blue-600 hover:bg-blue-50"
          >
            Ver
          </Button>
          <PermissionGate permission="gestionar_intereses">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(`/intereses/${interest.id_interes_pk}/editar`)}
            >
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="gestionar_intereses">
            <Button
              size="sm"
              variant="danger"
              onClick={() => setConfirmDelete({ open: true, interest })}
            >
              Eliminar
            </Button>
          </PermissionGate>
          {interest.estado === 'generado' && (
            <PermissionGate permission="gestionar_intereses">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleStatusUpdate(interest, 'pendiente')}
              >
                Pendiente
              </Button>
            </PermissionGate>
          )}
          {interest.estado === 'pendiente' && (
            <PermissionGate permission="gestionar_intereses">
              <Button
                size="sm"
                variant="primary"
                onClick={() => handleStatusUpdate(interest, 'pagado')}
              >
                Pagado
              </Button>
            </PermissionGate>
          )}
        </div>
      ),
    },
  ];

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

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

          <div className="bg-gray-50 rounded-lg p-6 shadow-inner border border-gray-200 mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Seleccionar Mes
                 </label>
                 <input
                   type="month"
                   value={selectedMonth}
                   onChange={(e) => handleMonthChange(e.target.value)}
                   className="px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
                 />
               </div>
               <div className="flex-1">
                 <SearchBar
                   placeholder="Buscar por cliente, identificación o mes..."
                   value={searchTerm}
                   onChange={setSearchTerm}
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Filtrar por Cliente
                 </label>
                 <input
                   type="text"
                   placeholder="Identificación del cliente"
                   value={clientFilter}
                   onChange={(e) => setClientFilter(e.target.value)}
                   className="px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">
                   Estado
                 </label>
                 <select
                   value={statusFilter}
                   onChange={(e) => setStatusFilter(e.target.value)}
                   className="px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
                 >
                   <option value="">Todos los estados</option>
                   <option value="generado">Generado</option>
                   <option value="pendiente">Pendiente</option>
                   <option value="pagado">Pagado</option>
                 </select>
               </div>
               <div className="flex gap-2">
                 <Button
                   onClick={() => fetchInterests(selectedMonth, 1, searchTerm, clientFilter, statusFilter)}
                   variant="primary"
                   size="md"
                 >
                   Filtrar
                 </Button>
               </div>
              <div className="flex gap-2">
                <PermissionGate permission="ver_reportes">
                  <Button
                    onClick={handleGenerateReport}
                    variant="secondary"
                    className="px-4 py-3"
                  >
                    Descargar Reporte PDF
                  </Button>
                  <Button
                    onClick={handleGenerateExcelReport}
                    variant="secondary"
                    className="px-4 py-3"
                  >
                    Descargar Reporte Excel
                  </Button>
                </PermissionGate>
              </div>
            </div>
            <div className="flex gap-6 mt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">${summary.total.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Total Intereses</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{summary.count}</p>
                <p className="text-sm text-gray-600">Cantidad</p>
              </div>
            </div>

            {/* Gráfico de Ingresos Mensuales */}
            {chartData.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Ingresos Mensuales por Intereses</h3>
                <BarChart width={600} height={300} data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip formatter={(value) => `$${value?.toLocaleString() || 0}`} />
                  <Legend />
                  <Bar dataKey="total_ingresos" fill="#8884d8" />
                </BarChart>
              </div>
            )}
          </div>

          <div className="mt-8">
            <Table
              data={filteredInterests}
              columns={columns}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => fetchInterests(selectedMonth, page, searchTerm, clientFilter, statusFilter)}
              loading={false}
            />
          </div>
        </div>

        {/* Historial por Cliente */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Historial de Intereses por Cliente</h2>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
            >
              <option value="">Selecciona un cliente</option>
              {interests.map((interest) => {
                const user = interest.empeño?.usuario;
                if (!user) return null;
                return (
                  <option key={user.id_usuario_pk} value={user.id_usuario_pk}>
                    {user.nombre_usuario} - {user.identificacion}
                  </option>
                );
              }).filter((option, index, self) => self.findIndex(o => o?.props?.value === option?.props?.value) === index)}
            </select>
            <Button
              onClick={fetchClientHistory}
              disabled={loadingClientHistory || !selectedClient}
              variant="primary"
            >
              {loadingClientHistory ? 'Cargando...' : 'Buscar Historial'}
            </Button>
          </div>

          {clientHistory.length > 0 && (
            <Table
              data={clientHistory}
              columns={[
                { key: 'mes_interes', label: 'Mes' },
                { key: 'valor_interes', label: 'Valor', render: (value) => `$${value?.toLocaleString() || 0}` },
                { key: 'estado', label: 'Estado' },
                { key: 'fecha_calculada', label: 'Fecha Cálculo', render: (value) => value ? new Date(value).toLocaleDateString() : 'N/A' },
              ]}
            />
          )}
        </div>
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

export default InterestsList;