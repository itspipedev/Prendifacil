import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { articuloService } from '../services/articuloService';
import toast from 'react-hot-toast';

export const useArticulos = () => {
  const navigate = useNavigate();
  const [articulos, setArticulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ tipo: '', estado: '', id_empeno: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, articulo: null });

  const fetchArticulos = useCallback(async (page = 1, search = '', tipo = '', estado = '', id_empeno = '', isPagination = false) => {
    try {
      if (isPagination) {
        setPaginationLoading(true);
      } else {
        setLoading(true);
      }
      const params = { page, limit: 10 };
      if (search) params.tipo = search; // Buscar por tipo
      if (tipo) params.tipo = tipo;
      if (estado) params.estado = estado;
      if (id_empeno) params.id_empeno = id_empeno;

      const response = await articuloService.getArticulos(params);
      setArticulos(response.data.articulos);
      setTotalPages(response.data.pagination.pages);
      setCurrentPage(response.data.pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar artículos');
    } finally {
      if (isPagination) {
        setPaginationLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchArticulos();
  }, [fetchArticulos]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchArticulos(1, term, filters.tipo, filters.estado, filters.id_empeno);
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchArticulos(1, searchTerm, newFilters.tipo, newFilters.estado, newFilters.id_empeno);
  };

  const handlePageChange = (page) => {
    fetchArticulos(page, searchTerm, filters.tipo, filters.estado, filters.id_empeno, true);
  };

  const handleView = (articulo) => {
    navigate(`/articulos/${articulo.id_articulo_pk}`);
  };

  const handleEdit = (articulo) => {
    navigate(`/articulos/${articulo.id_articulo_pk}/editar`);
  };

  const handleDelete = async (articulo) => {
    try {
      await articuloService.deleteArticulo(articulo.id_articulo_pk);
      toast.success('Artículo eliminado correctamente');
      fetchArticulos(currentPage, searchTerm, filters.tipo, filters.estado, filters.id_empeno);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar artículo');
    }
    setConfirmDelete({ open: false, articulo: null });
  };

  return {
    articulos,
    loading,
    error,
    searchTerm,
    filters,
    currentPage,
    totalPages,
    paginationLoading,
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
