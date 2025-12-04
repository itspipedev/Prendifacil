import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Header = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    console.log('User data in Header:', user);
    console.log('User avatar:', user?.avatar);
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full bg-gradient-to-r from-white via-blue-50 to-white shadow-md border-b border-gray-200 px-6 py-4 flex justify-between items-center backdrop-blur-sm z-50 h-20">
      
      {/* Logo y Marca */}
      <div className="flex items-center">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md mr-3">
          <span className="text-white font-bold text-lg">P</span>
        </div>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">PrendiFácil</h1>
      </div>

      {/* Usuario y menú */}
      <div className="relative ml-auto">
        <button
          onClick={toggleMenu}
          className="flex items-center space-x-3 text-gray-700 hover:text-gray-900 focus:outline-none transition-colors duration-200"
        >
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold shadow-lg overflow-hidden">
            {user?.avatar ? (
              <img 
                src={`${user.avatar}${user.avatar.includes('?') ? '&' : '?'}t=${user.fecha_actualizacion ? new Date(user.fecha_actualizacion).getTime() : new Date().getTime()}`} 
                alt="Avatar" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <span>{user?.nombre_usuario?.charAt(0)?.toUpperCase() || user?.correo_usuario?.charAt(0)?.toUpperCase() || 'U'}</span>
            )}
          </div>
          <span className="hidden md:block font-medium">{user?.nombre_usuario || user?.correo_usuario || 'Usuario'}</span>
          <svg className="w-5 h-5 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown menú */}
        {isMenuOpen && (
          <div className="absolute right-0 mt-3 w-56 bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl py-2 z-10 border border-gray-200 transition-all duration-300 ease-in-out">
            <div className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white rounded-t-2xl">
              <div className="font-semibold text-gray-800">{user?.nombre_usuario || 'Usuario'}</div>
              <div className="text-gray-500 text-xs">
                {user?.roles && user.roles.length > 0 ? user.roles.join(', ') : 'Sin rol'}
              </div>
            </div>
            <Link
              to="/profile"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-700 transition-all duration-200"
            >
              Perfil
            </Link>
            <button
              onClick={() => {
                logout();
                setIsMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:text-red-700 transition-all duration-200 rounded-b-2xl"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;