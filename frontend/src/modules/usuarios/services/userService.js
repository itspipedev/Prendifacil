import api from '../../../services/api';


export const userService = {
  // Operaciones para usuarios regulares (/api/usuarios)
  async getUsers(params = {}) {
    const response = await api.get('/usuarios', { params });
    return response;
  },

  async getUserById(id) {
    const response = await api.get(`/usuarios/${id}`);
    return response;
  },

  async createUser(userData) {
    const response = await api.post('/usuarios', userData);
    return response;
  },

  async updateUser(id, userData) {
    const response = await api.put(`/usuarios/${id}`, userData);
    return response;
  },

  async deleteUser(id) {
    const response = await api.delete(`/usuarios/${id}`);
    return response;
  },

  async searchUsers(query) {
    const response = await api.get('/usuarios/buscar', { params: { q: query } });
    return response;
  },

  // Operaciones para admin (/api/admin/usuarios)
  async getAdminUsers() {
    try {
      console.log('UserService: Intentando obtener usuarios admin');
      console.log('UserService: Token presente:', !!localStorage.getItem('token'));
      const response = await api.get('/admin/usuarios');
      console.log('UserService: Respuesta exitosa de usuarios admin:', response.data);
      return response;
    } catch (error) {
      console.error('UserService: Error al obtener usuarios admin:', error);
      console.error('UserService: Status:', error.response?.status);
      console.error('UserService: Data:', error.response?.data);
      throw error;
    }
  },

  async getAdminUserById(id) {
    const response = await api.get(`/admin/usuarios/${id}`);
    return response;
  },

  async createAdminUser(userData) {
    const response = await api.post('/admin/usuarios', userData);
    return response;
  },

  async updateAdminUser(id, userData) {
    const response = await api.put(`/admin/usuarios/${id}`, userData);
    return response;
  },

  async deleteAdminUser(id) {
    const response = await api.delete(`/admin/usuarios/${id}`);
    return response;
  },

  // Actualizar perfil del usuario actual con avatar
  async updateProfile(userData, avatarFile = null) {
    const formData = new FormData();

    // Agregar datos del usuario
    Object.keys(userData).forEach(key => {
      if (userData[key] !== null && userData[key] !== undefined) {
        formData.append(key, userData[key]);
      }
    });

    // Agregar avatar si existe
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    const response = await api.patch('/usuarios/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Obtener todos los roles disponibles
  async getRoles() {
    const response = await api.get('/admin/roles');
    return response;
  },

  // Cambiar roles de un usuario
  async updateUserRoles(userId, roles) {
    const response = await api.put(`/admin/usuarios/${userId}/roles`, { roles });
    return response;
  },

  // Obtener todos los permisos disponibles
  async getPermissions() {
    const response = await api.get('/permissions');
    return response;
  },

  // Obtener permisos de un usuario específico
  async getUserPermissions(userId) {
    const response = await api.get(`/usuarios/${userId}`);
    return response;
  },

  // Asignar permiso a un usuario
  async assignPermission(userId, permissionId) {
    const response = await api.post(`/usuarios/${userId}/permisos`, { id_permiso: permissionId });
    return response;
  },

  // Desasignar permiso de un usuario
  async unassignPermission(userId, permissionId) {
    const response = await api.delete(`/usuarios/${userId}/permisos/${permissionId}`);
    return response;
  },
};