import api from './api.js';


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
    const response = await api.post('/articulos', articuloData);
    return response;
  },

  // Actualizar artículo
  async updateArticulo(id, articuloData) {
    const response = await api.put(`/articulos/${id}`, articuloData);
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