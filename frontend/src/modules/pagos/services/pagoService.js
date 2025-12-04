import api from '../../../services/api';

export const pagoService = {
  registrarPago: async (data) => {
    return await api.post('/pagos', data);
  },

  getPagosPorPrestamo: async (idPrestamo) => {
    return await api.get(`/pagos/prestamo/${idPrestamo}`);
  },

  getAllPagos: async () => {
    return await api.get('/pagos');
  }
};
