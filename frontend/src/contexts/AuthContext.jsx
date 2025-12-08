import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../modules/auth/services/authService';
import { userService } from '../modules/usuarios/services/userService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    }
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setRoles([]);
    setPermissions([]);
    setIsAuthenticated(false);
    toast.success('Sesión cerrada');
  };

  const refreshUserData = async () => {
    if (user?.id_usuario_pk) {
      try {
        const response = await userService.getUserById(user.id_usuario_pk);
        setUser(response.data);
        setRoles(response.data.roles || []);
        setPermissions(response.data.permissions || []);
      } catch (error) {
        console.error('Error refreshing user data:', error);
      }
    }
  };

  const updateUserState = (userData) => {
    if (userData) {
      console.log('AuthContext: Updating user state directly:', userData);
      setUser(userData);
      setRoles(userData.roles || []);
      setPermissions(userData.permissions || []);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const payload = JSON.parse(atob(storedToken.split('.')[1]));
          console.log('AuthContext: Payload decodificado del token:', payload);
          const permissions = payload.permissions || [];
          // Cargar datos completos del usuario
          const response = await userService.getUserById(payload.id_usuario_pk);
          setUser(response.data);
          setRoles(response.data.roles || []);
          // Prioritize permissions from API to ensure they are up to date
          setPermissions(response.data.permissions || permissions || []);
          setIsAuthenticated(true);
        } catch (error) {
          console.error('AuthContext: Error loading user data:', error);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    console.log('AuthContext: Starting login process');
    try {
      const response = await authService.login(email, password);
      console.log('AuthContext: Login response data:', response.data);
      const { token: newToken, user: userData } = response.data;

      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      setRoles(userData.roles || []);
      setPermissions(userData.permissions || []);
      console.log('AuthContext.login: Permissions set:', userData.permissions || []);
      setIsAuthenticated(true);

      toast.success('Inicio de sesión exitoso');
      return { success: true };
    } catch (error) {
      console.error('AuthContext: Login failed:', error);
      const message = error.response?.data?.message || error.response?.data?.msg || 'Error al iniciar sesión';
      toast.error(message);
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    console.log('AuthContext: Starting register process with data:', userData);
    try {
      const response = await authService.register(userData);
      console.log('AuthContext: Register response:', response.data);
      toast.success('Registro exitoso. Por favor, inicia sesión.');
      return { success: true };
    } catch (error) {
      console.error('AuthContext: Register failed:', error);
      const message = error.response?.data?.message || error.response?.data?.msg || 'Error al registrarse';
      toast.error(message);
      return { success: false, message };
    }
  };

  const hasPermission = (permission) => {
    const result = permissions.includes(permission);
    console.log('AuthContext.hasPermission:', permission, 'permissions:', permissions, 'result:', result);
    return result;
  };

  const value = {
    user,
    token,
    roles,
    permissions,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    refreshUserData,
    updateUserState,
    hasPermission,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};