import { useState, useEffect, useCallback } from 'react';
import { reportService } from '../services/reportService';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

export const useReportes = () => {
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

  const loadReports = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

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

  return {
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
  };
};
