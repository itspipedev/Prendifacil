import { useEffect, useState } from 'react';
import { reportService } from '../services/reportService';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import SearchBar from '../components/ui/SearchBar';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resumenGeneral, setResumenGeneral] = useState(null);
  const [gananciasTotales, setGananciasTotales] = useState(null);
  const [resumenMensual, setResumenMensual] = useState([]);
  const [empenosPorTipo, setEmpenosPorTipo] = useState([]);
  const [ingresosMensuales, setIngresosMensuales] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState('');
  const [reporteUsuario, setReporteUsuario] = useState(null);
  const [buscandoUsuario, setBuscandoUsuario] = useState(false);
  const [historialEmpenos, setHistorialEmpenos] = useState([]);
  const [buscandoHistorial, setBuscandoHistorial] = useState(false);
  const [usuariosConEmpenos, setUsuariosConEmpenos] = useState([]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      const [
        resumenRes,
        gananciasRes,
        mensualRes,
        empenosRes,
        ingresosRes,
        usuariosRes
      ] = await Promise.all([
        reportService.getResumenGeneral(),
        reportService.getGananciasTotales(),
        reportService.getResumenMensual(),
        reportService.getEmpenosPorTipo(),
        reportService.getIngresosMensuales(),
        reportService.getUsuariosConEmpenos()
      ]);

      setResumenGeneral(resumenRes.data);
      setGananciasTotales(gananciasRes.data);
      setResumenMensual(mensualRes.data);
      setEmpenosPorTipo(empenosRes.data);
      setIngresosMensuales(ingresosRes.data.ingresos_mensuales);
      setUsuariosConEmpenos(usuariosRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar reportes');
    } finally {
      setLoading(false);
    }
  };

  const buscarUsuario = async () => {
    if (!usuarioSeleccionado.trim()) {
      toast.error('Seleccione un usuario');
      return;
    }

    try {
      setBuscandoUsuario(true);
      const response = await reportService.getPrestamosPorUsuario(usuarioSeleccionado);
      setReporteUsuario(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al buscar usuario');
      setReporteUsuario(null);
    } finally {
      setBuscandoUsuario(false);
    }
  };

  const buscarHistorialEmpenos = async () => {
    if (!usuarioSeleccionado.trim()) {
      toast.error('Seleccione un usuario');
      return;
    }

    try {
      setBuscandoHistorial(true);
      const response = await reportService.getHistorialEmpenosPorUsuario(usuarioSeleccionado);
      setHistorialEmpenos(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al buscar historial de empeños');
      setHistorialEmpenos([]);
    } finally {
      setBuscandoHistorial(false);
    }
  };

  const exportarResumenGeneralPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Sistema de Prendas', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(14);
    doc.text('Reporte General del Sistema', pageWidth / 2, 35, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`, 20, 50);

    // Data
    let y = 70;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumen General:', 20, y);
    y += 15;

    doc.setFont('helvetica', 'normal');
    doc.text(`Total de préstamos activos: ${resumenGeneral?.total_prestamos_activos || 0}`, 30, y);
    y += 10;
    doc.text(`Valor total de préstamos activos: ${formatCurrency(resumenGeneral?.valor_total || 0)}`, 30, y);
    y += 10;
    doc.text(`Ganancias totales por intereses: ${formatCurrency(gananciasTotales?.totalGanancias || 0)}`, 30, y);
    y += 10;
    doc.text(`Total de empeños registrados: ${empenosPorTipo.reduce((acc, item) => acc + item.cantidad_empenos, 0)}`, 30, y);

    // Footer
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.text('Sistema de Gestión de Prendas - Reporte generado automáticamente', pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save('reporte_general.pdf');
    toast.success('PDF del resumen general exportado correctamente');
  };

  const exportarIngresosMensualesPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Sistema de Prendas', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(14);
    doc.text('Ingresos por Intereses Mensuales', pageWidth / 2, 35, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`, 20, 50);
    doc.text(`Año: ${new Date().getFullYear()}`, 20, 60);

    // Table header
    let y = 75;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Mes', 20, y);
    doc.text('Ingresos', 80, y);

    // Line
    doc.line(20, y + 2, pageWidth - 20, y + 2);

    y += 10;
    doc.setFont('helvetica', 'normal');

    ingresosMensuales.forEach((item) => {
      doc.text(item.mes, 20, y);
      doc.text(formatCurrency(item.total_ingresos), 80, y);
      y += 8;
    });

    // Footer
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.text('Sistema de Gestión de Prendas - Reporte generado automáticamente', pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save('ingresos_mensuales.pdf');
    toast.success('PDF de ingresos mensuales exportado correctamente');
  };

  const exportarEmpenosPorTipoPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Sistema de Prendas', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(14);
    doc.text('Empeños por Tipo de Artículo', pageWidth / 2, 35, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`, 20, 50);

    // Table header
    let y = 65;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Tipo de Artículo', 20, y);
    doc.text('Cantidad', 120, y);

    // Line
    doc.line(20, y + 2, pageWidth - 20, y + 2);

    y += 10;
    doc.setFont('helvetica', 'normal');

    empenosPorTipo.forEach((item) => {
      doc.text(item.tipo_articulo, 20, y);
      doc.text(`${item.cantidad_empenos}`, 120, y);
      y += 8;
    });

    // Footer
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.text('Sistema de Gestión de Prendas - Reporte generado automáticamente', pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save('empenos_por_tipo.pdf');
    toast.success('PDF de empeños por tipo exportado correctamente');
  };

  const exportarPDF = () => {
    const data = historialEmpenos.historial_empenos || [];
    if (!data || data.length === 0) {
      toast.error('No hay datos para exportar');
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Sistema de Prendas', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(14);
    doc.text('Historial de Empeños por Usuario', pageWidth / 2, 35, { align: 'center' });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`, 20, 50);
    doc.text(`Usuario: ${historialEmpenos.usuario?.nombre || 'N/A'} - ${historialEmpenos.usuario?.identificacion || 'N/A'}`, 20, 60);
    doc.text(`Total de empeños: ${data.length}`, 20, 70);

    // Table header
    let y = 85;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('N°', 20, y);
    doc.text('Fecha', 35, y);
    doc.text('Artículos', 70, y);
    doc.text('Monto', 120, y);
    doc.text('Estado', 150, y);

    // Line
    doc.line(20, y + 2, pageWidth - 20, y + 2);

    y += 10;
    doc.setFont('helvetica', 'normal');

    data.forEach((item, index) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }

      const fecha = new Date(item.fecha_empeno).toLocaleDateString('es-ES');
      const articulos = item.articulos?.length || 0;
      const monto = formatCurrency(item.valor_total);
      const estado = item.estado;

      doc.text(`${index + 1}`, 20, y);
      doc.text(fecha, 35, y);
      doc.text(`${articulos}`, 70, y);
      doc.text(monto, 120, y);
      doc.text(estado, 150, y);

      y += 8;
    });

    // Footer
    doc.setFontSize(8);
    doc.text('Sistema de Gestión de Prendas - Reporte generado automáticamente', pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save(`historial_empenos_${historialEmpenos.usuario?.identificacion || 'usuario'}.pdf`);
    toast.success('PDF exportado correctamente');
  };

  const exportarExcel = () => {
    const data = historialEmpenos.historial_empenos || [];
    if (!data || data.length === 0) {
      toast.error('No hay datos para exportar');
      return;
    }

    // Preparar datos para Excel
    const excelData = data.map((item, index) => ({
      'N°': index + 1,
      'Fecha': new Date(item.fecha_empeno).toLocaleDateString('es-ES'),
      'Artículos': item.articulos?.length || 0,
      'Monto': item.valor_total,
      'Estado': item.estado
    }));

    // Crear hoja de cálculo
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Historial Empeños');

    // Descargar archivo
    XLSX.writeFile(wb, `historial_empenos_${historialEmpenos.usuario?.identificacion || 'usuario'}.xlsx`);
    toast.success('Excel exportado correctamente');
  };

  useEffect(() => {
    loadReports();
  }, []);


  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-8 animate-fade-in">Reportes</h1>

      {/* Reporte 1: Resumen General */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-to-br from-gray-50 to-gray-100" title="Reporte 1: Resumen General">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Total de préstamos activos y su valor total</h3>
          <Button
            onClick={() => exportarResumenGeneralPDF()}
            variant="secondary"
            size="sm"
          >
            Exportar PDF
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="text-3xl font-bold text-blue-700">
              {resumenGeneral?.total_prestamos_activos || 0}
            </div>
            <p className="text-sm text-blue-600">Total Préstamos Activos</p>
          </Card>
          <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="text-3xl font-bold text-green-700">
              {formatCurrency(resumenGeneral?.valor_total || 0)}
            </div>
            <p className="text-sm text-green-600">Valor Total</p>
          </Card>
          <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="text-3xl font-bold text-purple-700">
              {formatCurrency(gananciasTotales?.totalGanancias || 0)}
            </div>
            <p className="text-sm text-purple-600">Ganancias Totales</p>
          </Card>
          <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="text-3xl font-bold text-orange-700">
              {empenosPorTipo.reduce((acc, item) => acc + item.cantidad_empenos, 0)}
            </div>
            <p className="text-sm text-orange-600">Total Empeños</p>
          </Card>
        </div>
      </Card>

      {/* Reportes Mensuales */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-to-br from-gray-50 to-gray-100" title="Resumen Mensual (Últimos 6 meses)">
        <div className="overflow-x-auto">
          <Table
            data={resumenMensual}
            columns={[
              { key: 'mes', label: 'Mes' },
              { key: 'totalPrestamos', label: 'Total Préstamos' },
              {
                key: 'montoTotal',
                label: 'Monto Total',
                render: (value) => formatCurrency(value)
              },
              {
                key: 'totalIntereses',
                label: 'Total Intereses',
                render: (value) => formatCurrency(value)
              },
            ]}
          />
        </div>
      </Card>

      {/* Reportes por Usuario */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-to-br from-gray-50 to-gray-100" title="Reportes por Usuario">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <select
              value={usuarioSeleccionado}
              onChange={(e) => setUsuarioSeleccionado(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
            >
              <option value="">Seleccione un usuario</option>
              {usuariosConEmpenos.map((usuario) => (
                <option key={usuario.id} value={usuario.identificacion}>
                  {usuario.nombre} - {usuario.identificacion} {usuario.total_empenos > 0 ? `(${usuario.total_empenos} empeños)` : '(sin empeños)'}
                </option>
              ))}
            </select>
            <Button
              onClick={buscarUsuario}
              disabled={buscandoUsuario || !usuarioSeleccionado}
              variant="primary"
              size="md"
            >
              {buscandoUsuario ? 'Buscando...' : 'Buscar'}
            </Button>
          </div>
          {reporteUsuario && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <h4 className="font-semibold text-blue-800 mb-2">Usuario</h4>
                <p className="text-lg text-blue-700">{reporteUsuario.usuario}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <h4 className="font-semibold text-green-800 mb-2">Total Préstamos</h4>
                <p className="text-3xl font-bold text-green-700">{reporteUsuario.totalPrestamos}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <h4 className="font-semibold text-purple-800 mb-2">Total Prestado</h4>
                <p className="text-3xl font-bold text-purple-700">{formatCurrency(reporteUsuario.totalPrestado)}</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Historial de Empeños por Usuario */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-to-br from-gray-50 to-gray-100" title="Historial de Empeños por Usuario">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <select
              value={usuarioSeleccionado}
              onChange={(e) => setUsuarioSeleccionado(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
            >
              <option value="">Seleccione un usuario</option>
              {usuariosConEmpenos.map((usuario) => (
                <option key={usuario.id} value={usuario.identificacion}>
                  {usuario.nombre} - {usuario.identificacion} {usuario.total_empenos > 0 ? `(${usuario.total_empenos} empeños)` : '(sin empeños)'}
                </option>
              ))}
            </select>
            <Button
              onClick={buscarHistorialEmpenos}
              disabled={buscandoHistorial || !usuarioSeleccionado}
              variant="primary"
              size="md"
            >
              {buscandoHistorial ? 'Buscando...' : 'Buscar Historial'}
            </Button>
            <Button
              onClick={exportarPDF}
              disabled={!historialEmpenos.historial_empenos || historialEmpenos.historial_empenos.length === 0}
              variant="secondary"
              size="md"
            >
              Exportar PDF
            </Button>
            <Button
              onClick={exportarExcel}
              disabled={!historialEmpenos.historial_empenos || historialEmpenos.historial_empenos.length === 0}
              variant="secondary"
              size="md"
            >
              Exportar Excel
            </Button>
          </div>
          {historialEmpenos.historial_empenos && historialEmpenos.historial_empenos.length > 0 && (
            <Table
              data={historialEmpenos.historial_empenos}
              columns={[
                { key: 'fecha_empeno', label: 'Fecha', render: (value) => new Date(value).toLocaleDateString() },
                { key: 'articulos', label: 'Artículos', render: (value) => value?.length || 0 },
                { key: 'valor_total', label: 'Monto', render: (value) => formatCurrency(value) },
                { key: 'estado', label: 'Estado' },
              ]}
            />
          )}
        </div>
      </Card>

      {/* Reporte 3: Estadísticas de Empeños por Tipo */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-to-br from-gray-50 to-gray-100" title="Reporte 3: Estadísticas de Empeños por Tipo">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Cantidad de empeños por tipo de artículo</h3>
          <Button
            onClick={exportarEmpenosPorTipoPDF}
            variant="secondary"
            size="sm"
          >
            Exportar PDF
          </Button>
        </div>
        <PieChart width={400} height={400}>
          <Pie
            data={empenosPorTipo}
            cx={200}
            cy={200}
            labelLine={false}
            label={({ tipo_articulo, cantidad_empenos }) => `${tipo_articulo}: ${cantidad_empenos}`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="cantidad_empenos"
          >
            {empenosPorTipo.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042'][index % 4]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </Card>

      {/* Reporte 2: Ingresos Mensuales por Intereses */}
      <Card className="hover:shadow-lg transition-shadow duration-300 bg-gradient-to-br from-gray-50 to-gray-100" title="Reporte 2: Ingresos Mensuales por Intereses">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Ingresos por intereses mensuales</h3>
          <Button
            onClick={exportarIngresosMensualesPDF}
            variant="secondary"
            size="sm"
          >
            Exportar PDF
          </Button>
        </div>
        <BarChart width={600} height={300} data={ingresosMensuales}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="mes" />
          <YAxis />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend />
          <Bar dataKey="total_ingresos" fill="#8884d8" />
        </BarChart>
      </Card>
      </div>
    </div>
  );
};

export default Reports;