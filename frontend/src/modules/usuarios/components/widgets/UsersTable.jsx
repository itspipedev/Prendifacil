import PropTypes from 'prop-types';
import Table from '../../../../components/ui/Table.jsx';
import Button from '../../../../components/ui/Button.jsx';
import PermissionGate from '../../../../components/PermissionGate.jsx';
import Badge from '../../../../components/ui/Badge.jsx';

const UsersTable = ({
  users,
  currentPage,
  totalPages,
  paginationLoading,
  onPageChange,
  onView,
  onChangeRoles,
  onEdit,
  onDelete
}) => {
  const columns = [
    { key: 'id_usuario_pk', label: 'ID', sortable: true },
    { key: 'nombre_usuario', label: 'Nombre', sortable: true },
    { key: 'identificacion', label: 'Identificación', sortable: true },
    { key: 'correo_usuario', label: 'Correo', sortable: true },
    { key: 'estado', label: 'Estado', sortable: true },
    {
      key: 'permisos',
      label: 'Permisos Extra',
      render: (value, user) => (
        <div className="text-sm">
          {user.permissions && user.permissions.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {user.permissions.slice(0, 2).map(p => (
                <Badge key={p.id_permiso_fk} variant="primary">
                  {p.permiso.nombre_permiso}
                </Badge>
              ))}
              {user.permissions.length > 2 && (
                <Badge variant="secondary">
                  +{user.permissions.length - 2} más
                </Badge>
              )}
            </div>
          ) : (
            <span className="text-gray-400 text-xs">Ninguno</span>
          )}
        </div>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, user) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => onView(user)}>
            Ver
          </Button>
          <PermissionGate permission="gestionar_roles">
            <Button size="sm" variant="info" onClick={() => onChangeRoles(user)}>
              Roles
            </Button>
          </PermissionGate>
          <PermissionGate permission="editar_usuarios">
            <Button size="sm" variant="secondary" onClick={() => onEdit(user)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_usuarios">
            <Button size="sm" variant="danger" onClick={() => onDelete(user)}>
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  return (
    <div className="mt-8">
      <Table
        data={users}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        loading={paginationLoading}
      />
    </div>
  );
};

UsersTable.propTypes = {
  users: PropTypes.array.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  paginationLoading: PropTypes.bool,
  onPageChange: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onChangeRoles: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default UsersTable;
