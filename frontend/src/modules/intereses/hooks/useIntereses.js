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
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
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

      setChartData(chartRes.data.ingresos_mensuales || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar intereses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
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
      'Fecha Cálculo': interest.fecha_calculada ? formatDate(interest.fecha_calculada) : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Intereses');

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
