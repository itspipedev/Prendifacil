import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { useAuth } from '../../../contexts/AuthContext';
import toast from 'react-hot-toast';

export const useUsers = () => {
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ estado: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, user: null });
  const [changeRolesModal, setChangeRolesModal] = useState({ open: false, user: null });
  const [availableRoles, setAvailableRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);

  const isAdmin = userRoles.includes('Admin');

  const fetchUsers = useCallback(async (page = 1, search = '', estado = '', isPagination = false) => {
    try {
      if (isPagination) {
        setPaginationLoading(true);
      } else {
        setLoading(true);
      }
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (estado) params.estado = estado;

      // Use admin endpoint for listing users in the dashboard
      const response = await userService.getAdminUsers(params);
      setUsers(response.data.usuarios);
      setTotalPages(response.data.pagination.pages);
      setCurrentPage(page);
    } catch (err) {
      console.error('Error fetching users:', err);
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.message || 'Error al cargar usuarios';
      setError(errorMsg);
    } finally {
      if (isPagination) {
        setPaginationLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const response = await userService.getRoles();
      setAvailableRoles(response.data);
    } catch (err) {
      console.error('Error al cargar roles:', err);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [fetchUsers, fetchRoles]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    fetchUsers(1, term, filters.estado);
  };

  const handleFilterChange = (estado) => {
    setFilters({ estado });
    fetchUsers(1, searchTerm, estado);
  };

  const handlePageChange = (page) => {
    fetchUsers(page, searchTerm, filters.estado, true);
  };

  const handleDelete = async (user) => {
    try {
      await userService.deleteUser(user.id_usuario_pk);
      toast.success('Usuario eliminado correctamente');
      fetchUsers(currentPage, searchTerm, filters.estado);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar usuario');
    }
    setConfirmDelete({ open: false, user: null });
  };

  const handleChangeRoles = (user) => {
    // Map role names (strings) to role IDs by looking them up in availableRoles
    const roleIds = user.roles 
      ? user.roles
          .map(roleName => availableRoles.find(r => r.nombre_rol === roleName)?.id_rol_pk)
          .filter(id => id !== undefined)
      : [];
    setSelectedRoles(roleIds);
    setChangeRolesModal({ open: true, user });
  };

  const handleRoleToggle = (roleId) => {
    setSelectedRoles(prev =>
      prev.includes(roleId)
        ? prev.filter(id => id !== roleId)
        : [...prev, roleId]
    );
  };

  const handleSaveRoles = async () => {
    try {
      await userService.updateUserRoles(changeRolesModal.user.id_usuario_pk, selectedRoles);
      toast.success('Roles actualizados correctamente');
      fetchUsers(currentPage, searchTerm, filters.estado);
      setChangeRolesModal({ open: false, user: null });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar roles');
    }
  };

  return {
    users,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    currentPage,
    totalPages,
    paginationLoading,
    confirmDelete,
    setConfirmDelete,
    changeRolesModal,
    setChangeRolesModal,
    availableRoles,
    selectedRoles,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handleDelete,
    handleChangeRoles,
    handleRoleToggle,
    handleSaveRoles,
    fetchUsers,
    navigate
  };
};
