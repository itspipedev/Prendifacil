import api from '../../../services/api';


export const reportService = {
  // Resumen general (totales y ganancias)
  async getResumenGeneral() {
    const response = await api.get('/reportes/resumen');
    return response;
  },

  // Ganancias totales
  async getGananciasTotales() {
    const response = await api.get('/reportes/ganancias');
    return response;
  },

  // Reportes mensuales (últimos 6 meses)
  async getResumenMensual() {
    const response = await api.get('/reportes/mensual');
    return response;
  },

  // Reportes por usuario (búsqueda y selección)
  async getPrestamosPorUsuario(identificacion) {
    const response = await api.get(`/reportes/usuario/${identificacion}`);
    return response;
  },

  // Estadísticas de empeños por tipo
  async getEmpenosPorTipo() {
    const response = await api.get('/reportes/empenos-por-tipo');
    return response;
  },

  // Ingresos mensuales por intereses
  async getIngresosMensuales(year) {
    const params = year ? { year } : {};
    const response = await api.get('/reportes/ingresos-mensuales', { params });
    return response;
  },

  // Historial de empeños por usuario
  async getHistorialEmpenosPorUsuario(identificacion) {
    const response = await api.get(`/reportes/historial-empenos/${identificacion}`);
    return response;
  },
  
  // Usuarios con empeños
  async getUsuariosConEmpenos() {
    const response = await api.get('/reportes/usuarios-con-empenos');
    return response;
  },
};