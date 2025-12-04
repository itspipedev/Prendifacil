import api from '../../../services/api';


export const permissionService = {
  // Listar permisos con filtros y paginación
  async getPermissions(params = {}) {
    const response = await api.get('/permissions', { params });
    return response;
  },

  // Obtener permiso por ID
  async getPermissionById(id) {
    const response = await api.get(`/permissions/${id}`);
    return response;
  },

  // Crear permiso
  async createPermission(permissionData) {
    const response = await api.post('/permissions', permissionData);
    return response;
  },

  // Actualizar permiso
  async updatePermission(id, permissionData) {
    const response = await api.put(`/permissions/${id}`, permissionData);
    return response;
  },

  // Eliminar permiso
  async deletePermission(id) {
    const response = await api.delete(`/permissions/${id}`);
    return response;
  },
};