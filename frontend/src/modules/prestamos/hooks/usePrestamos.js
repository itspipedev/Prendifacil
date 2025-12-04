import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { prestamoService } from '../services/prestamoService';
import toast from 'react-hot-toast';

export const usePrestamos = () => {
  const navigate = useNavigate();
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ estado: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, prestamo: null });

  const fetchPrestamos = useCallback(async (page = 1, search = '', estado = '') => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (estado) params.estado = estado;

      const response = await prestamoService.getPrestamos(params);
      setPrestamos(response.data);
      setTotalPages(1); // Simplificado, ajustar si hay paginación en backend
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar préstamos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrestamos();
  }, [fetchPrestamos]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchPrestamos(1, term, filters.estado);
  };

  const handleFilterChange = (estado) => {
    setFilters({ estado });
    fetchPrestamos(1, searchTerm, estado);
  };

  const handlePageChange = (page) => {
    fetchPrestamos(page, searchTerm, filters.estado);
  };

  const handleView = (prestamo) => {
    navigate(`/prestamos/${prestamo.id_prestamo_pk}`);
  };

  const handleEdit = (prestamo) => {
    navigate(`/prestamos/${prestamo.id_prestamo_pk}/editar`);
  };

  const handleDelete = async (prestamo) => {
    try {
      await prestamoService.deletePrestamo(prestamo.id_prestamo_pk);
      toast.success('Préstamo eliminado correctamente');
      fetchPrestamos(currentPage, searchTerm, filters.estado);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar préstamo');
    }
    setConfirmDelete({ open: false, prestamo: null });
  };

  return {
    prestamos,
    loading,
    error,
    searchTerm,
    filters,
    currentPage,
    totalPages,
    confirmDelete,
    setConfirmDelete,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handleView,
    handleEdit,
    handleDelete,
    navigate
  };
};
