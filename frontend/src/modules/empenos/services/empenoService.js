import api from '../../../services/api';


export const empenoService = {
  // Obtener todos los empeños con filtros opcionales
  async getEmpenos(params = {}) {
    const response = await api.get('/empenos', { params });
    return response;
  },

  // Alias for consistency with other services
  async getAllEmpenos(params = {}) {
    return this.getEmpenos(params);
  },

  // Obtener empeño por ID
  async getEmpenoById(id) {
    const response = await api.get(`/empenos/${id}`);
    return response;
  },

  // Crear nuevo empeño
  async createEmpeno(empenoData) {
    const response = await api.post('/empenos', empenoData);
    return response;
  },

  // Actualizar empeño
  async updateEmpeno(id, empenoData) {
    const response = await api.put(`/empenos/${id}`, empenoData);
    return response;
  },

  // Eliminar empeño
  async deleteEmpeno(id) {
    const response = await api.delete(`/empenos/${id}`);
    return response;
  },

  // Obtener empeños disponibles (sin préstamo activo)
  async getEmpenosDisponibles() {
    const response = await api.get('/empenos/disponibles');
    return response;
  },

  // Agregar préstamo a un empeño existente
  async addPrestamoToEmpeno(id, prestamoData) {
    const response = await api.post(`/empenos/${id}/prestamos`, prestamoData);
    return response;
  },

  // Agregar artículo a un empeño existente
  async addArticuloToEmpeno(id, articuloData) {
    const response = await api.post(`/empenos/${id}/articulos`, articuloData);
    return response;
  },

  // Agregar artículo (alias for consistency)
  async addArticulo(empenoId, articuloData) {
    const response = await api.post(`/empenos/${empenoId}/articulos`, articuloData);
    return response;
  },
};