import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import Dashboard from '../modules/dashboard/pages/Dashboard';
import UsersList from '../modules/usuarios/pages/UsersList';
import UserDetail from '../modules/usuarios/pages/UserDetail';
import UserForm from '../modules/usuarios/pages/UserForm';
import PrestamosList from '../modules/prestamos/pages/PrestamosList';
import PrestamoDetail from '../modules/prestamos/pages/PrestamoDetail';
import PrestamoForm from '../modules/prestamos/pages/PrestamoForm';
import EmpenosList from '../modules/empenos/pages/EmpenosList';
import EmpenoDetail from '../modules/empenos/pages/EmpenoDetail';
import EmpenoForm from '../modules/empenos/pages/EmpenoForm';
import ArticulosList from '../modules/articulos/pages/ArticulosList';
import ArticuloDetail from '../modules/articulos/pages/ArticuloDetail';
import ArticuloForm from '../modules/articulos/pages/ArticuloForm';
import Reports from '../modules/reportes/pages/Reports';
import InterestsList from '../modules/intereses/pages/InterestsList';
import InterestDetail from '../modules/intereses/pages/InterestDetail';
import InterestForm from '../modules/intereses/pages/InterestForm';
import Profile from '../modules/usuarios/pages/Profile';
import PermissionsList from '../modules/usuarios/pages/PermissionsList';
import PermissionDetail from '../modules/usuarios/pages/PermissionDetail';
import PermissionForm from '../modules/usuarios/pages/PermissionForm';
import RolesList from '../modules/usuarios/pages/RolesListComponent';
import RoleDetail from '../modules/usuarios/pages/RoleDetail';
import RoleForm from '../modules/usuarios/pages/RoleForm';
import PagosList from '../modules/pagos/pages/PagosList';
import RegistrarPago from '../modules/pagos/pages/RegistrarPago';

const PrivateRoutes = () => {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* Usuarios */}
        <Route path="usuarios" element={<UsersList />} />
        <Route path="usuarios/:id" element={<UserDetail />} />
        <Route path="usuarios/new" element={<UserForm />} />
        <Route path="usuarios/:id/editar" element={<UserForm />} />
        
        {/* Empeños */}
        <Route path="empenos" element={<EmpenosList />} />
        <Route path="empenos/:id" element={<EmpenoDetail />} />
        <Route path="empenos/new" element={<EmpenoForm />} />
        <Route path="empenos/:id/editar" element={<EmpenoForm />} />
        
        {/* Préstamos */}
        <Route path="prestamos" element={<PrestamosList />} />
        <Route path="prestamos/:id" element={<PrestamoDetail />} />
        <Route path="prestamos/new" element={<PrestamoForm />} />
        <Route path="prestamos/:id/editar" element={<PrestamoForm />} />
        
        {/* Artículos */}
        <Route path="articulos" element={<ArticulosList />} />
        <Route path="articulos/:id" element={<ArticuloDetail />} />
        <Route path="articulos/new" element={<ArticuloForm />} />
        <Route path="articulos/:id/editar" element={<ArticuloForm />} />
        
        {/* Intereses */}
        <Route path="intereses" element={<InterestsList />} />
        <Route path="intereses/:id" element={<InterestDetail />} />
        <Route path="intereses/new" element={<InterestForm />} />
        <Route path="intereses/:id/editar" element={<InterestForm />} />
        
        {/* Reportes */}
        <Route path="reportes" element={<Reports />} />
        
        {/* Perfil y Configuración */}
        <Route path="profile" element={<Profile />} />
        <Route path="permisos" element={<PermissionsList />} />
        <Route path="permisos/:id" element={<PermissionDetail />} />
        <Route path="permisos/new" element={<PermissionForm />} />
        <Route path="permisos/:id/editar" element={<PermissionForm />} />
        <Route path="roles" element={<RolesList />} />
        <Route path="roles/:id" element={<RoleDetail />} />
        <Route path="roles/new" element={<RoleForm />} />
        <Route path="roles/:id/editar" element={<RoleForm />} />
        
        {/* Pagos */}
        <Route path="pagos" element={<PagosList />} />
        <Route path="pagos/new" element={<RegistrarPago />} />
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  );
};

export default PrivateRoutes;
