import { useState } from 'react';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { empenoService } from '../../empenos/services/empenoService';
import { prestamoService } from '../../prestamos/services/prestamoService';
import { pagoService } from '../../pagos/services/pagoService';
import { interestService } from '../../intereses/services/interestService';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable'; // Ensure this is available or use manual positioning
import * as XLSX from 'xlsx';

const ReportesFeature = () => {
  const [reportType, setReportType] = useState('empenos');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const reportTypes = [
    { value: 'empenos', label: '📦 Empeños', description: 'Reporte de empeños activos y finalizados' },
    { value: 'prestamos', label: '💰 Préstamos', description: 'Reporte de préstamos otorgados' },
    { value: 'pagos', label: '💵 Pagos', description: 'Reporte de pagos recibidos' },
    { value: 'intereses', label: '📈 Intereses', description: 'Reporte de intereses generados' },
  ];

  const handleGenerateReport = async () => {
    if (!dateRange.start || !dateRange.end) {
      toast.error('Selecciona un rango de fechas');
      return;
    }

    try {
      setLoading(true);
      let data = [];
      let summary = {};

      const params = {
        startDate: dateRange.start,
        endDate: dateRange.end,
        limit: 1000 // Fetch all for report
      };

      // Fetch data based on type
      switch (reportType) {
        case 'empenos':
          const empenosRes = await empenoService.getAllEmpenos(params); // Need to ensure this supports date range
          data = empenosRes.data.empenos || [];
          summary = {
            total: data.length,
            ingresos: data.reduce((sum, item) => sum + (item.valor_total || 0), 0),
            egresos: 0 // Empeños are technically egresos (money out) or assets in? Let's say value
          };
          break;
        case 'prestamos':
          const prestamosRes = await prestamoService.getAllPrestamos(params);
          data = prestamosRes.data || [];
          summary = {
            total: data.length,
            ingresos: 0,
            egresos: data.reduce((sum, item) => sum + (item.monto_prestamo || 0), 0)
          };
          break;
        case 'pagos':
          const pagosRes = await pagoService.getAllPagos(params);
          data = pagosRes.data || [];
          summary = {
            total: data.length,
            ingresos: data.reduce((sum, item) => sum + (item.monto_pago || 0), 0),
            egresos: 0
          };
          break;
        case 'intereses':
          const interesesRes = await interestService.getAllInterests(params);
          data = interesesRes.data.intereses || [];
          summary = {
            total: data.length,
            ingresos: data.reduce((sum, item) => sum + (item.valor_interes || 0), 0),
            egresos: 0
          };
          break;
        default:
          break;
      }

      setReportData({ type: reportType, data, summary, dateRange });
      toast.success('Reporte generado correctamente');
    } catch (error) {
      console.error(error);
      toast.error('Error al generar reporte');
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = () => {
    if (!reportData) return;

    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(63, 81, 181); // Professional Indigo
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(`Reporte de ${reportTypes.find(t => t.value === reportType)?.label.split(' ')[1]}`, 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });

    // Summary Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('Resumen del Periodo', 20, 60);
    
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(`Desde: ${dateRange.start}`, 20, 70);
    doc.text(`Hasta: ${dateRange.end}`, 80, 70);
    
    doc.text(`Total Registros: ${reportData.summary.total}`, 20, 80);
    if (reportType === 'pagos' || reportType === 'intereses') {
        doc.text(`Total Ingresos: $${reportData.summary.ingresos.toLocaleString()}`, 20, 90);
    } else if (reportType === 'prestamos') {
        doc.text(`Total Prestado: $${reportData.summary.egresos.toLocaleString()}`, 20, 90);
    } else if (reportType === 'empenos') {
        doc.text(`Valor Total Avalúos: $${reportData.summary.ingresos.toLocaleString()}`, 20, 90);
    }

    // Table Header
    let y = 110;
    doc.setFillColor(240, 240, 240);
    doc.rect(20, y - 5, 170, 10, 'F');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');

    // Define columns based on type
    let columns = [];
    if (reportType === 'empenos') {
        columns = ['ID', 'Cliente', 'Fecha', 'Valor', 'Estado'];
    } else if (reportType === 'prestamos') {
        columns = ['ID', 'Cliente', 'Fecha', 'Monto', 'Estado'];
    } else if (reportType === 'pagos') {
        columns = ['ID', 'Cliente', 'Fecha', 'Monto', 'Tipo'];
    } else if (reportType === 'intereses') {
        columns = ['ID', 'Cliente', 'Mes', 'Valor', 'Estado'];
    }

    let xPositions = [25, 50, 100, 130, 160];
    columns.forEach((col, i) => {
        doc.text(col, xPositions[i], y);
    });
    
    y += 10;
    doc.setFont('helvetica', 'normal');

    // Table Rows
    reportData.data.forEach((item, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      let rowData = [];
      if (reportType === 'empenos') {
          rowData = [
              item.id_empeno_pk,
              item.usuario?.nombre_usuario || 'N/A',
              new Date(item.fecha_empeno).toLocaleDateString(),
              `$${item.valor_total?.toLocaleString()}`,
              item.estado
          ];
      } else if (reportType === 'prestamos') {
          rowData = [
              item.id_prestamo_pk,
              item.empeño?.usuario?.nombre_usuario || 'N/A',
              new Date(item.fecha_inicio).toLocaleDateString(),
              `$${item.monto_prestamo?.toLocaleString()}`,
              item.estado
          ];
      } else if (reportType === 'pagos') {
          rowData = [
              item.id_pago_pk,
              item.prestamo?.empeño?.usuario?.nombre_usuario || 'N/A',
              new Date(item.fecha_pago).toLocaleDateString(),
              `$${item.monto_pago?.toLocaleString()}`,
              item.tipo_pago
          ];
      } else if (reportType === 'intereses') {
          rowData = [
              item.id_interes_pk,
              item.empeño?.usuario?.nombre_usuario || 'N/A',
              item.mes_interes,
              `$${item.valor_interes?.toLocaleString()}`,
              item.estado
          ];
      }

      rowData.forEach((text, i) => {
          doc.text(String(text).substring(0, 20), xPositions[i], y);
      });
      
      // Zebra striping
      if (index % 2 !== 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, y - 4, 170, 6, 'F');
        rowData.forEach((text, i) => {
            doc.text(String(text).substring(0, 20), xPositions[i], y);
        });
      }
      
      y += 8;
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Página ${i} de ${pageCount}`, 105, 290, { align: 'center' });
    }

    doc.save(`reporte_${reportType}_${dateRange.start}.pdf`);
    toast.success('PDF exportado correctamente');
  };

  const generateExcel = () => {
    if (!reportData) return;

    const excelData = reportData.data.map(item => {
        if (reportType === 'empenos') {
            return {
                ID: item.id_empeno_pk,
                Cliente: item.usuario?.nombre_usuario,
                Identificacion: item.usuario?.identificacion,
                Fecha: new Date(item.fecha_empeno).toLocaleDateString(),
                Valor: item.valor_total,
                Estado: item.estado
            };
        } else if (reportType === 'prestamos') {
            return {
                ID: item.id_prestamo_pk,
                Cliente: item.empeño?.usuario?.nombre_usuario,
                Fecha: new Date(item.fecha_inicio).toLocaleDateString(),
                Monto: item.monto_prestamo,
                Interes: item.tasa_interes,
                Estado: item.estado
            };
        } else if (reportType === 'pagos') {
            return {
                ID: item.id_pago_pk,
                Cliente: item.prestamo?.empeño?.usuario?.nombre_usuario,
                Fecha: new Date(item.fecha_pago).toLocaleDateString(),
                Monto: item.monto_pago,
                Tipo: item.tipo_pago,
                Metodo: item.metodo_pago
            };
        } else if (reportType === 'intereses') {
            return {
                ID: item.id_interes_pk,
                Cliente: item.empeño?.usuario?.nombre_usuario,
                Mes: item.mes_interes,
                Valor: item.valor_interes,
                Estado: item.estado
            };
        }
        return {};
    });

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, reportType.toUpperCase());
    XLSX.writeFile(wb, `reporte_${reportType}_${dateRange.start}.xlsx`);
    toast.success('Excel exportado correctamente');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
            Reportes y Análisis
          </h1>
          <p className="text-gray-600 mt-2">Genera reportes detallados del sistema</p>
        </div>

        {/* Report Type Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reportTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setReportType(type.value)}
              className={`p-6 rounded-lg border-2 transition-all duration-200 text-left ${
                reportType === type.value
                  ? 'border-blue-600 bg-blue-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
              }`}
            >
              <div className="text-2xl mb-2">{type.label.split(' ')[0]}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{type.label.split(' ').slice(1).join(' ')}</h3>
              <p className="text-sm text-gray-600">{type.description}</p>
            </button>
          ))}
        </div>

        {/* Date Range and Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Configuración del Reporte</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Inicio
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Fin
              </label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={handleGenerateReport}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              {loading ? 'Generando...' : 'Generar Reporte'}
            </Button>
            
            {reportData && (
              <>
                <Button
                  variant="outline"
                  onClick={generatePDF}
                  className="flex-1 sm:flex-none text-red-600 border-red-200 hover:bg-red-50"
                >
                  Descargar PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={generateExcel}
                  className="flex-1 sm:flex-none text-green-600 border-green-200 hover:bg-green-50"
                >
                  Descargar Excel
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Report Results */}
        {loading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        )}

        {reportData && !loading && (
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Vista Previa</h2>
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-600 mb-1">Total Registros</p>
                <p className="text-2xl font-bold text-blue-600">
                  {reportData.summary.total}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <p className="text-sm text-gray-600 mb-1">Total Valor</p>
                <p className="text-2xl font-bold text-green-600">
                  ${(reportData.summary.ingresos || reportData.summary.egresos).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Data Table Preview */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {reportType === 'empenos' && (
                        <>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        </>
                    )}
                    {reportType === 'prestamos' && (
                        <>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        </>
                    )}
                    {reportType === 'pagos' && (
                        <>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                        </>
                    )}
                    {reportType === 'intereses' && (
                        <>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mes</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                        </>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportData.data.slice(0, 5).map((item, idx) => (
                    <tr key={idx}>
                       {reportType === 'empenos' && (
                        <>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.id_empeno_pk}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.usuario?.nombre_usuario}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(item.fecha_empeno).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.valor_total?.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.estado}</td>
                        </>
                    )}
                    {reportType === 'prestamos' && (
                        <>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.id_prestamo_pk}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.empeño?.usuario?.nombre_usuario}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(item.fecha_inicio).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.monto_prestamo?.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.estado}</td>
                        </>
                    )}
                    {reportType === 'pagos' && (
                        <>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.id_pago_pk}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.prestamo?.empeño?.usuario?.nombre_usuario}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(item.fecha_pago).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.monto_pago?.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.tipo_pago}</td>
                        </>
                    )}
                    {reportType === 'intereses' && (
                        <>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.id_interes_pk}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.empeño?.usuario?.nombre_usuario}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.mes_interes}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.valor_interes?.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.estado}</td>
                        </>
                    )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {reportData.data.length > 5 && (
                <div className="px-6 py-3 bg-gray-50 text-center text-sm text-gray-500">
                    Mostrando 5 de {reportData.data.length} registros
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportesFeature;
