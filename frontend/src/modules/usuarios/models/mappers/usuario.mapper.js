export const mapUserToDisplay = (user) => ({
  ...user,
  rolLabel: user.roles?.[0]?.nombre_rol || 'Sin Rol',
  estadoLabel: user.estado.charAt(0).toUpperCase() + user.estado.slice(1),
});
