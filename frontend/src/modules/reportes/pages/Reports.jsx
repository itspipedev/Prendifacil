import { useReportes } from '../hooks/useReportes';
import Card from '../../../components/ui/Card.jsx';
import Table from '../../../components/ui/Table.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';

// Widgets
import ResumenGeneralCards from '../components/widgets/ResumenGeneralCards';
import EmpenosPorTipoChart from '../components/widgets/EmpenosPorTipoChart';
import IngresosMensualesChart from '../components/widgets/IngresosMensualesChart';
import ReporteUsuario from '../components/widgets/ReporteUsuario';

const Reports = () => {
  const {
    loading,
    error,
    resumenGeneral,
    gananciasTotales,
    resumenMensual,
    empenosPorTipo,
    ingresosMensuales,
    usuarioSeleccionado,
    setUsuarioSeleccionado,
    reporteUsuario,
    buscandoUsuario,
    historialEmpenos,
    buscandoHistorial,
    usuariosConEmpenos,
    formatCurrency,
    buscarUsuario,
    buscarHistorialEmpenos,
    exportarResumenGeneralPDF,
    exportarIngresosMensualesPDF,
    exportarEmpenosPorTipoPDF,
    exportarPDF,
    exportarExcel
  } = useReportes();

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
        <ResumenGeneralCards 
          resumenGeneral={resumenGeneral} 
          gananciasTotales={gananciasTotales} 
          empenosPorTipo={empenosPorTipo} 
          formatCurrency={formatCurrency} 
        />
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
        <ReporteUsuario 
          usuariosConEmpenos={usuariosConEmpenos}
          usuarioSeleccionado={usuarioSeleccionado}
          setUsuarioSeleccionado={setUsuarioSeleccionado}
          buscarUsuario={buscarUsuario}
          buscandoUsuario={buscandoUsuario}
          reporteUsuario={reporteUsuario}
          formatCurrency={formatCurrency}
        />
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
        <EmpenosPorTipoChart data={empenosPorTipo} />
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
        <IngresosMensualesChart data={ingresosMensuales} formatCurrency={formatCurrency} />
      </Card>
      </div>
    </div>
  );
};

export default Reports;