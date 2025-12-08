import api from '../../../services/api';


export const prestamoService = {
  // Listar todos los préstamos
  async getPrestamos(params = {}) {
    const response = await api.get('/prestamos', { params });
    return response;
  },

  // Alias for consistency
  async getAllPrestamos(params = {}) {
    return this.getPrestamos(params);
  },

  // Obtener préstamo por ID
  async getPrestamoById(id) {
    const response = await api.get(`/prestamos/${id}`);
    return response;
  },

  // Crear nuevo préstamo
  async createPrestamo(prestamoData) {
    const response = await api.post('/prestamos', prestamoData);
    return response;
  },

  // Actualizar préstamo
  async updatePrestamo(id, prestamoData) {
    const response = await api.put(`/prestamos/${id}`, prestamoData);
    return response;
  },

  // Eliminar préstamo
  async deletePrestamo(id) {
    const response = await api.delete(`/prestamos/${id}`);
    return response;
  },
};