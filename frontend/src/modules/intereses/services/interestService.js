import api from '../../../services/api';


export const interestService = {
  // Registrar un nuevo interés
  async createInterest(interestData) {
    const response = await api.post('/interes', interestData);
    return response;
  },

  // Obtener interés por ID
  async getInterestById(id) {
    const response = await api.get(`/interes/${id}`);
    return response;
  },

  // Listar intereses por préstamo
  async getInterestsByLoan(loanId) {
    const response = await api.get(`/interes/prestamo/${loanId}`);
    return response;
  },

  // Historial de intereses por cliente
  async getInterestsByClient(clientId) {
    const response = await api.get(`/interes/cliente/${clientId}`);
    return response;
  },

  // Historial de intereses por mes
  async getInterestsByMonth(month, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/intereses/mes/${month}?${queryString}` : `/intereses/mes/${month}`;
    const response = await api.get(url);
    return response;
  },

  // Obtener todos los intereses (con filtros opcionales)
  async getAllInterests(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/intereses?${queryString}` : '/intereses';
    const response = await api.get(url);
    return response;
  },

  // Actualizar interés completo
  async updateInterest(id, interestData) {
    const response = await api.put(`/interes/${id}`, interestData);
    return response;
  },

  // Actualizar estado de interés
  async updateInterestStatus(id, status) {
    const response = await api.put(`/interes/${id}/estado`, { estado: status });
    return response;
  },

  // Eliminar interés
  async deleteInterest(id) {
    const response = await api.delete(`/interes/${id}`);
    return response;
  },

  // Calcular intereses automáticamente para un mes
  async calculateAutomaticInterests(month) {
    const response = await api.post('/interes/calcular-automatico', { mes: month });
    return response;
  },
};