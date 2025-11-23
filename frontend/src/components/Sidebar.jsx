import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdPeople, MdAttachMoney, MdCreditCard, MdInventory, MdBarChart, MdHome, MdTrendingUp, MdSecurity, MdGroup } from 'react-icons/md';

const Sidebar = () => {

  const menuItems = [
    { path: '/dashboard', label: 'Inicio', icon: MdHome, permission: null },
    { path: '/usuarios', label: 'Usuarios', icon: MdPeople, permission: 'ver_usuarios' },
    { path: '/empenos', label: 'Empeños', icon: MdAttachMoney, permission: 'ver_empenos' },
    { path: '/prestamos', label: 'Préstamos', icon: MdCreditCard, permission: 'ver_prestamos' },
    { path: '/articulos', label: 'Artículos', icon: MdInventory, permission: 'ver_articulos' },
    { path: '/intereses', label: 'Intereses', icon: MdTrendingUp, permission: 'ver_intereses' },
    { path: '/reportes', label: 'Reportes', icon: MdBarChart, permission: 'ver_reportes' },
    { path: '/permisos', label: 'Permisos', icon: MdSecurity, permission: 'gestionar_permisos' },
    { path: '/roles', label: 'Roles', icon: MdGroup, permission: 'gestionar_roles' },
  ];

  return (
    <aside className="fixed top-0 left-0 z-50 h-full bg-gradient-to-b from-blue-50 to-white shadow-2xl border-r border-gray-200 w-64 hidden lg:block">
      <div className="flex flex-col h-full">
        {/* Header del sidebar */}
        <div className="flex items-center justify-center p-6 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <h2 className="text-xl font-bold text-gray-800 tracking-tight">PrendiFácil</h2>
          </div>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-3">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ease-in-out transform ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105 border-r-4 border-blue-700'
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-700 hover:shadow-md hover:scale-105'
                    }`
                  }
                >
                  <item.icon className="mr-4 text-lg" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

      </div>
    </aside>
  );
};

export default Sidebar;
