export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP'
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-CO');
};

export const getEstadoColor = (estado) => {
  switch (estado) {
    case 'generado': return 'bg-gray-100 text-gray-800';
    case 'pendiente': return 'bg-yellow-100 text-yellow-800';
    case 'pagado': return 'bg-green-100 text-green-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};
