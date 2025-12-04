export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const calculateInterest = (monto, tasaMensual, meses) => {
  const interesMensual = (monto * tasaMensual) / 100;
  return interesMensual * meses;
};

export const calculateTotal = (monto, tasaMensual, meses) => {
  return monto + calculateInterest(monto, tasaMensual, meses);
};
