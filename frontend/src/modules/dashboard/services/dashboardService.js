import api from '../../../services/api';


export const dashboardService = {
  async getResumen() {
    try {
      console.log('DashboardService: Intentando obtener resumen del dashboard');
      console.log('DashboardService: Token presente:', !!localStorage.getItem('token'));
      const response = await api.get('/admin/resumen');
      console.log('DashboardService: Respuesta exitosa del resumen:', response.data);
      return response;
    } catch (error) {
      console.error('DashboardService: Error al obtener resumen:', error);
      console.error('DashboardService: Status:', error.response?.status);
      console.error('DashboardService: Data:', error.response?.data);
      throw error;
    }
  },
};