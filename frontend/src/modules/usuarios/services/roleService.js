import api from '../../../services/api';


export const roleService = {
  // Listar roles con filtros y paginación
  async getRoles(params = {}) {
    const response = await api.get('/roles', { params });
    return response;
  },

  // Obtener rol por ID
  async getRoleById(id) {
    const response = await api.get(`/roles/${id}`);
    return response;
  },

  // Crear rol
  async createRole(roleData) {
    const response = await api.post('/roles', roleData);
    return response;
  },

  // Actualizar rol
  async updateRole(id, roleData) {
    const response = await api.put(`/roles/${id}`, roleData);
    return response;
  },

  // Eliminar rol
  async deleteRole(id) {
    const response = await api.delete(`/roles/${id}`);
    return response;
  },

  // Asignar permiso a rol
  async assignPermissionToRole(roleId, permissionId) {
    const response = await api.post(`/roles/${roleId}/permisos`, { id_permiso: permissionId });
    return response;
  },

  // Desasignar permiso de rol
  async unassignPermissionFromRole(roleId, permissionId) {
    const response = await api.delete(`/roles/${roleId}/permisos/${permissionId}`);
    return response;
  },
};