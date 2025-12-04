import { useUsers } from '../hooks/useUsers';
import Button from '../../../components/ui/Button.jsx';
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import PermissionGate from '../../../components/PermissionGate';
import UsersFilter from '../components/widgets/UsersFilter';
import UsersTable from '../components/widgets/UsersTable';
import ChangeRolesModal from '../components/widgets/ChangeRolesModal';

import { useState } from 'react';
import RolesList from '../pages/RolesListComponent';
import PermissionsList from '../pages/PermissionsList';

const UsersFeature = () => {
  const [activeTab, setActiveTab] = useState('users');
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
    navigate
  } = useUsers();

  const handleView = (user) => {
    navigate(`/usuarios/${user.id_usuario_pk}`);
  };

  const handleEdit = (user) => {
    navigate(`/usuarios/${user.id_usuario_pk}/editar`);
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
                  onClick={() => navigate('/usuarios/new')}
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
                  onClick={() => navigate('/roles/new')}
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
                  onClick={() => navigate('/permisos/new')}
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
                onEdit={handleEdit}
                onDelete={(user) => setConfirmDelete({ open: true, user })}
              />
            </>
          )}

          {activeTab === 'roles' && <RolesList embedded={true} />}
          
          {activeTab === 'permissions' && <PermissionsList embedded={true} />}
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
      </div>
    </div>
  );
};

export default UsersFeature;
