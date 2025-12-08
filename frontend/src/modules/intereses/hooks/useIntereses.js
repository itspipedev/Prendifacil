import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { interestService } from '../services/interestService';
import { reportService } from '../../reportes/services/reportService';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { formatDate } from '../models/mappers/interest.mapper';

export const useIntereses = () => {
  const navigate = useNavigate();
  const [interests, setInterests] = useState([]);
  const [filteredInterests, setFilteredInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(''); // Empty to show all by default
  const [summary, setSummary] = useState({ total: 0, count: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, interest: null });
  const [chartData, setChartData] = useState([]);

  const fetchInterests = useCallback(async (month, page = 1, search = '', client = '', status = '') => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (client) params.cliente = client;
      if (status) params.estado = status;
      if (month) params.mes = month; // Optional month filter

      // Use Promise.allSettled to handle report failure gracefully
      const [interestsResult, chartResult] = await Promise.allSettled([
        interestService.getAllInterests(params),
        reportService.getIngresosMensuales(month ? new Date(month + '-01').getFullYear() : new Date().getFullYear())
      ]);

      // Handle interests result
      if (interestsResult.status === 'fulfilled') {
        const interestsData = interestsResult.value.data.intereses || [];
        setInterests(interestsData);
        setFilteredInterests(interestsData);
        setTotalPages(interestsResult.value.data.pagination?.pages || 1);
        setCurrentPage(interestsResult.value.data.pagination?.page || 1);
        setSummary({
          total: interestsResult.value.data.total_intereses || 0,
          count: interestsResult.value.data.cantidad_intereses || 0
        });
      } else {
        throw new Error(interestsResult.reason?.response?.data?.message || 'Error al cargar intereses');
      }

      // Handle chart result (optional)
      if (chartResult.status === 'fulfilled') {
        setChartData(chartResult.value.data.ingresos_mensuales || []);
      } else {
        console.warn('Error loading chart data:', chartResult.reason);
        setChartData([]); // Don't break the UI, just show empty chart
      }

    } catch (err) {
      setError(err.message || 'Error al cargar intereses');
      toast.error(err.message || 'Error al cargar intereses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch without month filter if desired, or with selectedMonth
    // For "same as empenos", we might want to start with NO month filter?
    // But the UI has a month picker. Let's keep using selectedMonth but make it optional in the UI if needed.
    // For now, we pass selectedMonth. If user clears it, we pass empty string.
    fetchInterests(selectedMonth);
  }, [selectedMonth, fetchInterests]);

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

  const handleGenerateReport = () => {
    if (filteredInterests.length === 0) {
      toast.error('No hay datos para generar el reporte');
      return;
    }

    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(59, 130, 246); // Blue header
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('Reporte de Intereses', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });

    // Summary Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('Resumen del Mes', 20, 60);
    
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(`Mes Seleccionado: ${selectedMonth}`, 20, 70);
    doc.text(`Total Recaudado: $${summary.total.toLocaleString()}`, 20, 80);
    doc.text(`Cantidad de Registros: ${summary.count}`, 20, 90);

    // Table Header
    let y = 110;
    doc.setFillColor(240, 240, 240);
    doc.rect(20, y - 5, 170, 10, 'F');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('Cliente', 25, y);
    doc.text('Mes', 80, y);
    doc.text('Valor', 110, y);
    doc.text('Estado', 140, y);
    doc.text('Fecha', 170, y);
    
    y += 10;
    doc.setFont('helvetica', 'normal');

    // Table Rows
    filteredInterests.forEach((interest, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      const cliente = interest.empeño?.usuario?.nombre_usuario || 'N/A';
      const mes = interest.mes_interes;
      const valor = `$${interest.valor_interes.toLocaleString()}`;
      const estado = interest.estado;
      const fecha = interest.fecha_calculada ? formatDate(interest.fecha_calculada) : 'N/A';

      doc.text(cliente.substring(0, 25), 25, y);
      doc.text(mes, 80, y);
      doc.text(valor, 110, y);
      doc.text(estado, 140, y);
      doc.text(fecha, 170, y);
      
      // Zebra striping
      if (index % 2 !== 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, y - 4, 170, 6, 'F');
        // Redraw text over background
        doc.text(cliente.substring(0, 25), 25, y);
        doc.text(mes, 80, y);
        doc.text(valor, 110, y);
        doc.text(estado, 140, y);
        doc.text(fecha, 170, y);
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

    doc.save(`reporte_intereses_${selectedMonth}.pdf`);
    toast.success('Reporte PDF descargado correctamente');
  };

  const handleGenerateExcelReport = () => {
    if (filteredInterests.length === 0) {
      toast.error('No hay datos para exportar');
      return;
    }

    const excelData = filteredInterests.map((interest) => ({
      'ID Registro': interest.id_interes_pk,
      'Cliente': interest.empeño?.usuario?.nombre_usuario || 'N/A',
      'Identificación': interest.empeño?.usuario?.identificacion || 'N/A',
      'Mes Correspondiente': interest.mes_interes,
      'Valor Interés': interest.valor_interes,
      'Estado Actual': interest.estado.toUpperCase(),
      'Fecha de Cálculo': interest.fecha_calculada ? formatDate(interest.fecha_calculada) : 'N/A',
      'Observaciones': interest.observaciones || ''
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Auto-width columns
    const wscols = [
      { wch: 10 }, // ID
      { wch: 30 }, // Cliente
      { wch: 15 }, // ID
      { wch: 20 }, // Mes
      { wch: 15 }, // Valor
      { wch: 15 }, // Estado
      { wch: 20 }, // Fecha
      { wch: 30 }  // Obs
    ];
    ws['!cols'] = wscols;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Reporte Intereses');

    XLSX.writeFile(wb, `intereses_${selectedMonth}.xlsx`);
    toast.success('Reporte Excel descargado correctamente');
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

  return {
    interests,
    filteredInterests,
    loading,
    error,
    selectedMonth,
    summary,
    searchTerm,
    setSearchTerm,
    clientFilter,
    setClientFilter,
    statusFilter,
    setStatusFilter,
    currentPage,
    totalPages,
    confirmDelete,
    setConfirmDelete,
    chartData,
    fetchInterests,
    handleMonthChange,
    handleStatusUpdate,
    handleGenerateReport,
    handleGenerateExcelReport,
    handleDelete,
    navigate
  };
};
