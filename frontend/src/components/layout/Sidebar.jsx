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
    { path: '/pagos', label: 'Pagos', icon: MdAttachMoney, permission: 'ver_pagos' },
    { path: '/reportes', label: 'Reportes', icon: MdBarChart, permission: 'ver_reportes' },
  ];

  return (
    <aside className="sticky top-20 h-[calc(100vh-5rem)] z-30 bg-gradient-to-b from-blue-50 to-white shadow-xl border-r border-gray-200 w-20 hover:w-64 transition-all duration-300 group hidden lg:block overflow-y-auto overflow-x-hidden flex-shrink-0 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-track]:bg-transparent">
      <div className="flex flex-col h-full">
        {/* Navegación */}

        {/* Navegación */}
        <nav className="flex-1 px-0 py-6">
          <ul className="space-y-3">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center h-12 rounded-xl transition-all duration-300 ease-in-out transform whitespace-nowrap mx-3 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-700 hover:shadow-md'
                    }`
                  }
                >
                  <div className="w-16 flex-shrink-0 flex items-center justify-center">
                    <item.icon className="text-2xl" />
                  </div>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-medium">{item.label}</span>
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
