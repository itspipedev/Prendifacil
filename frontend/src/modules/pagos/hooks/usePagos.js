import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { pagoService } from '../services/pagoService';

export const usePagos = () => {
  const navigate = useNavigate();
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPagos = useCallback(async () => {
    try {
      setLoading(true);
      const response = await pagoService.getAllPagos();
      setPagos(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar pagos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPagos();
  }, [fetchPagos]);

  return {
    pagos,
    loading,
    error,
    navigate
  };
};
