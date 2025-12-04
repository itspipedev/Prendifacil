import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../modules/auth/pages/Login';
import Register from '../modules/auth/pages/Register';

const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default PublicRoutes;
