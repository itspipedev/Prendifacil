import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { empenoService } from '../services/empenoService';
import toast from 'react-hot-toast';

export const useEmpenos = () => {
  const navigate = useNavigate();
  const [empenos, setEmpenos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ estado: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, empeno: null });

  const fetchEmpenos = useCallback(async (page = 1, search = '', estado = '') => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (estado) params.estado = estado;

      const response = await empenoService.getEmpenos(params);
      setEmpenos(response.data);
      setTotalPages(1); // Simplificado, ajustar si hay paginación en backend
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar empeños');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmpenos();
  }, [fetchEmpenos]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchEmpenos(1, term, filters.estado);
  };

  const handleFilterChange = (estado) => {
    setFilters({ estado });
    fetchEmpenos(1, searchTerm, estado);
  };

  const handlePageChange = (page) => {
    fetchEmpenos(page, searchTerm, filters.estado);
  };

  const handleView = (empeno) => {
    navigate(`/empenos/${empeno.id_empeno_pk}`);
  };

  const handleEdit = (empeno) => {
    navigate(`/empenos/${empeno.id_empeno_pk}/editar`);
  };

  const handleDelete = async (empeno) => {
    try {
      await empenoService.deleteEmpeno(empeno.id_empeno_pk);
      toast.success('Empeño eliminado correctamente');
      fetchEmpenos(currentPage, searchTerm, filters.estado);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar empeño');
    }
    setConfirmDelete({ open: false, empeno: null });
  };

  return {
    empenos,
    loading,
    error,
    searchTerm,
    setSearchTerm,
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
    fetchEmpenos,
    navigate
  };
};
