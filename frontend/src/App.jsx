import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UsersList from './pages/UsersList';
import UserDetail from './pages/UserDetail';
import UserForm from './pages/UserForm';
import PrestamosList from './pages/PrestamosList';
import PrestamoDetail from './pages/PrestamoDetail';
import PrestamoForm from './pages/PrestamoForm';
import EmpenosList from './pages/EmpenosList';
import EmpenoDetail from './pages/EmpenoDetail';
import EmpenoForm from './pages/EmpenoForm';
import ArticulosList from './pages/ArticulosList';
import ArticuloDetail from './pages/ArticuloDetail';
import ArticuloForm from './pages/ArticuloForm';
import Reports from './pages/Reports';
import InterestsList from './pages/InterestsList';
import InterestDetail from './pages/InterestDetail';
import InterestForm from './pages/InterestForm';
import Profile from './pages/Profile';
import PermissionsList from './pages/PermissionsList';
import PermissionDetail from './pages/PermissionDetail';
import PermissionForm from './pages/PermissionForm';
import RolesList from './pages/RolesList';
import RoleDetail from './pages/RoleDetail';
import RoleForm from './pages/RoleForm';
import PrivateRoute from './components/PrivateRoute';
import DashboardLayout from './components/DashboardLayout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Login />} />

        {/* Rutas privadas con layout */}
        <Route path="/" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="usuarios" element={<UsersList />} />
          <Route path="usuarios/:id" element={<UserDetail />} />
          <Route path="usuarios/new" element={<UserForm />} />
          <Route path="usuarios/:id/editar" element={<UserForm />} />
          <Route path="empenos" element={<EmpenosList />} />
          <Route path="empenos/:id" element={<EmpenoDetail />} />
          <Route path="empenos/new" element={<EmpenoForm />} />
          <Route path="empenos/:id/editar" element={<EmpenoForm />} />
          <Route path="prestamos" element={<PrestamosList />} />
          <Route path="prestamos/:id" element={<PrestamoDetail />} />
          <Route path="prestamos/new" element={<PrestamoForm />} />
          <Route path="prestamos/:id/editar" element={<PrestamoForm />} />
          <Route path="articulos" element={<ArticulosList />} />
          <Route path="articulos/:id" element={<ArticuloDetail />} />
          <Route path="articulos/new" element={<ArticuloForm />} />
          <Route path="articulos/:id/editar" element={<ArticuloForm />} />
          <Route path="intereses" element={<InterestsList />} />
          <Route path="intereses/:id" element={<InterestDetail />} />
          <Route path="intereses/new" element={<InterestForm />} />
          <Route path="intereses/:id/editar" element={<InterestForm />} />
          <Route path="reportes" element={<Reports />} />
          <Route path="profile" element={<Profile />} />
          <Route path="permisos" element={<PermissionsList />} />
          <Route path="permisos/:id" element={<PermissionDetail />} />
          <Route path="permisos/new" element={<PermissionForm />} />
          <Route path="permisos/:id/editar" element={<PermissionForm />} />
          <Route path="roles" element={<RolesList />} />
          <Route path="roles/:id" element={<RoleDetail />} />
          <Route path="roles/new" element={<RoleForm />} />
          <Route path="roles/:id/editar" element={<RoleForm />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
