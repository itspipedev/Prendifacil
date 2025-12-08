import { useUsers } from '../hooks/useUsers';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import PermissionGate from '../../../components/PermissionGate';
import UsersFilter from '../components/widgets/UsersFilter';
import UsersTable from '../components/widgets/UsersTable';
import ChangeRolesModal from '../components/widgets/ChangeRolesModal';
import UserFormModal from '../components/widgets/UserFormModal';
import RoleFormModal from '../components/widgets/RoleFormModal';
import PermissionFormModal from '../components/widgets/PermissionFormModal';
import UserDetailModal from '../components/widgets/UserDetailModal';

import { useState } from 'react';
import RolesList from '../pages/RolesListComponent';
import PermissionsList from '../pages/PermissionsList';

const UsersFeature = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [userModal, setUserModal] = useState({ open: false, user: null });
  const [roleModal, setRoleModal] = useState({ open: false, role: null });
  const [permissionModal, setPermissionModal] = useState({ open: false, permission: null });
  const [userDetailModal, setUserDetailModal] = useState({ open: false, user: null });

  const {
    users,
    loading,
    error,
    searchTerm,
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
    setSearchTerm,
    handleFilterChange,
    handlePageChange,
    handleDelete,
    handleChangeRoles,
    handleRoleToggle,
    handleSaveRoles,
    navigate,
    fetchUsers // Assuming this exists or I need to trigger a refresh
  } = useUsers();

  // Handlers for User Modal
  const handleNewUser = () => setUserModal({ open: true, user: null });
  const handleUserSuccess = () => {
    fetchUsers(currentPage, searchTerm); // Refresh list
    setUserModal({ open: false, user: null });
  };

  // Handlers for Role Modal
  const handleNewRole = () => setRoleModal({ open: true, role: null });
  const handleEditRole = (role) => setRoleModal({ open: true, role });
  const handleRoleSuccess = () => {
    // We might need to refresh roles list here. 
    // Since RolesList fetches its own data, we might need to pass a refresh trigger or key.
    // For now, let's just close the modal. The list might not update automatically without a refresh mechanism.
    // A simple way is to force re-render of RolesList by changing a key, or passing a callback if RolesList supports it.
    // Let's assume RolesList will refetch if we mount it again or we can pass a ref. 
    // Actually, simpler: pass a `refresh` prop or key to RolesList.
    setRoleModal({ open: false, role: null });
    // To force refresh, we can toggle a state that is passed as key to RolesList
    setRefreshRoles(prev => prev + 1);
  };
  const [refreshRoles, setRefreshRoles] = useState(0);

  // Handlers for Permission Modal
  const handleNewPermission = () => setPermissionModal({ open: true, permission: null });
  const handleEditPermission = (permission) => setPermissionModal({ open: true, permission });
  const handlePermissionSuccess = () => {
    setPermissionModal({ open: false, permission: null });
    setRefreshPermissions(prev => prev + 1);
  };
  const [refreshPermissions, setRefreshPermissions] = useState(0);

  const handleView = (user) => {
    setUserDetailModal({ open: true, user });
  };

  if (loading) return <LoadingSpinner />;

  // Show UI even if there's an error, just with a warning message
  const displayUsers = error ? [] : users;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Gestión de Usuarios, Roles y Permisos
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Administra usuarios, roles y permisos en el sistema</p>
              {error && activeTab === 'users' && (
                <div className="mt-3 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-sm">
                  ⚠️ {error}
                </div>
              )}
            </div>
            {activeTab === 'users' && (
              <PermissionGate permission="crear_usuarios">
                <Button
                  variant="primary"
                  onClick={handleNewUser}
                  className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
                >
                  Nuevo Usuario
                </Button>
              </PermissionGate>
            )}
            {activeTab === 'roles' && (
              <PermissionGate permission="gestionar_roles">
                <Button
                  variant="primary"
                  onClick={handleNewRole}
                  className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
                >
                  Nuevo Rol
                </Button>
              </PermissionGate>
            )}
            {activeTab === 'permissions' && (
              <PermissionGate permission="gestionar_permisos">
                <Button
                  variant="primary"
                  onClick={handleNewPermission}
                  className="transition-all duration-300 hover:scale-105 hover:shadow-lg"
                >
                  Nuevo Permiso
                </Button>
              </PermissionGate>
            )}
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mb-6 border-b border-gray-200">
            <button
              className={`pb-3 px-4 font-medium text-lg transition-colors duration-200 ${
                activeTab === 'users'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('users')}
            >
              Usuarios
            </button>
            <PermissionGate permission="gestionar_roles">
              <button
                className={`pb-3 px-4 font-medium text-lg transition-colors duration-200 ${
                  activeTab === 'roles'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('roles')}
              >
                Roles
              </button>
            </PermissionGate>
            <PermissionGate permission="gestionar_permisos">
              <button
                className={`pb-3 px-4 font-medium text-lg transition-colors duration-200 ${
                  activeTab === 'permissions'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('permissions')}
              >
                Permisos
              </button>
            </PermissionGate>
          </div>

          {activeTab === 'users' && (
            <>
              <UsersFilter
                searchTerm={searchTerm}
                filters={filters}
                onSearch={handleSearch}
                setSearchTerm={setSearchTerm}
                onFilterChange={handleFilterChange}
              />

              <UsersTable
                users={displayUsers}
                currentPage={currentPage}
                totalPages={totalPages}
                paginationLoading={paginationLoading}
                onPageChange={handlePageChange}
                onView={handleView}
                onChangeRoles={handleChangeRoles}
                onDelete={(user) => setConfirmDelete({ open: true, user })}
              />
            </>
          )}

          {activeTab === 'roles' && (
            <RolesList 
              embedded={true} 
              key={refreshRoles}
              onEdit={handleEditRole}
              onNew={handleNewRole}
            />
          )}
          
          {activeTab === 'permissions' && (
            <PermissionsList 
              embedded={true} 
              key={refreshPermissions}
              onEdit={handleEditPermission}
              onNew={handleNewPermission}
            />
          )}
        </div>

        <ConfirmDialog
          open={confirmDelete.open}
          title="Eliminar Usuario"
          message={`¿Estás seguro de que quieres eliminar al usuario ${confirmDelete.user?.nombre_usuario}?`}
          onConfirm={() => handleDelete(confirmDelete.user)}
          onCancel={() => setConfirmDelete({ open: false, user: null })}
        />

        <ChangeRolesModal
          open={changeRolesModal.open}
          user={changeRolesModal.user}
          availableRoles={availableRoles}
          selectedRoles={selectedRoles}
          onClose={() => setChangeRolesModal({ open: false, user: null })}
          onSave={handleSaveRoles}
          onRoleToggle={handleRoleToggle}
        />

        <UserFormModal
          isOpen={userModal.open}
          onClose={() => setUserModal({ open: false, user: null })}
          onSuccess={handleUserSuccess}
          user={userModal.user}
        />

        <RoleFormModal
          isOpen={roleModal.open}
          onClose={() => setRoleModal({ open: false, role: null })}
          onSuccess={handleRoleSuccess}
          role={roleModal.role}
        />

        <PermissionFormModal
          isOpen={permissionModal.open}
          onClose={() => setPermissionModal({ open: false, permission: null })}
          onSuccess={handlePermissionSuccess}
          permission={permissionModal.permission}
        />

        <UserDetailModal
          isOpen={userDetailModal.open}
          onClose={() => setUserDetailModal({ open: false, user: null })}
          user={userDetailModal.user}
          onSuccess={handleUserSuccess}
        />
      </div>
    </div>
  );
};

export default UsersFeature;
