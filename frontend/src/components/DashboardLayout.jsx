import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Sidebar />
      <main className="ml-0 lg:ml-64 pt-16 p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;