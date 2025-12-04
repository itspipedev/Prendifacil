import api from '../../../services/api';


export const authService = {
  async login(email, password) {
    console.log('AuthService: Attempting login with email:', email);
    try {
      const response = await api.post('/auth/login', { correo_usuario: email, password_usuario: password });
      console.log('AuthService: Login response:', response.data);
      return response;
    } catch (error) {
      console.error('AuthService: Login error:', error.response?.data || error.message);
      throw error;
    }
  },

  async register(userData) {
    console.log('AuthService: Attempting register with data:', userData);
    try {
      const formData = new FormData();
      formData.append('nombre_usuario', userData.name);
      formData.append('identificacion', userData.identificacion);
      formData.append('correo_usuario', userData.email);
      formData.append('password_usuario', userData.password);
      if (userData.avatar) {
        formData.append('avatar', userData.avatar);
      }

      const response = await api.post('/auth/register', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('AuthService: Register response:', response.data);
      return response;
    } catch (error) {
      console.error('AuthService: Register error:', error.response?.data || error.message);
      throw error;
    }
  },

  async logout() {
    console.log('AuthService: Attempting logout');
    try {
      const response = await api.post('/auth/logout');
      console.log('AuthService: Logout response:', response.data);
      return response;
    } catch (error) {
      console.error('AuthService: Logout error:', error.response?.data || error.message);
      throw error;
    }
  },
};