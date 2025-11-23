import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const PermissionGate = ({ permission, children }) => {
  const { hasPermission, roles } = useAuth();

  const allowed = hasPermission(permission) || roles.includes('Admin');
  console.log('PermissionGate:', permission, 'allowed:', allowed, 'roles:', roles);

  if (!allowed) {
    return null;
  }

  return <>{children}</>;
};

export default PermissionGate;