import React from 'react';
import { AuthProvider } from './AuthContext';

export const GlobalProvider = ({ children }) => {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
};