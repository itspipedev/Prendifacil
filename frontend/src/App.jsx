import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './modules/auth/pages/Login';
import Register from './modules/auth/pages/Register';
import PrivateRoutes from './routes/PrivateRoutes';
import LoadingSpinner from './components/ui/LoadingSpinner';

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" replace />} />
        
        {/* Protected routes */}
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <PrivateRoutes />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
