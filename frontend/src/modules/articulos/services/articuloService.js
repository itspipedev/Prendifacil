import api from '../../../services/api';


export const articuloService = {
  // Listar todos los artículos
  async getArticulos(params = {}) {
    const response = await api.get('/articulos', { params });
    return response;
  },

  // Obtener artículo por ID
  async getArticuloById(id) {
    const response = await api.get(`/articulos/${id}`);
    return response;
  },

  // Crear nuevo artículo
  async createArticulo(articuloData) {
    const isFormData = articuloData instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await api.post('/articulos', articuloData, config);
    return response;
  },

  // Actualizar artículo
  async updateArticulo(id, articuloData) {
    const isFormData = articuloData instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await api.put(`/articulos/${id}`, articuloData, config);
    return response;
  },

  // Eliminar artículo
  async deleteArticulo(id) {
    const response = await api.delete(`/articulos/${id}`);
    return response;
  },

  // Obtener artículos por tipo
  async getArticulosPorTipo() {
    const response = await api.get('/articulos/tipo');
    return response;
  },
};