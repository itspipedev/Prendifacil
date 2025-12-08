import Modal from '../../../../components/ui/Modal.jsx';
import Button from '../../../../components/ui/Button.jsx';

const ChangeRolesModal = ({
  open,
  user,
  availableRoles,
  selectedRoles,
  onClose,
  onSave,
  onRoleToggle
}) => {
  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={`Cambiar Roles - ${user?.nombre_usuario || ''}`}
      size="md"
    >
      <div className="space-y-3 mb-6">
        {availableRoles.map(role => (
          <label key={role.id_rol_pk} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedRoles.includes(role.id_rol_pk)}
              onChange={() => onRoleToggle(role.id_rol_pk)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span className="ml-3 text-gray-700 font-medium">{role.nombre_rol}</span>
            {role.descripcion && (
              <span className="ml-2 text-sm text-gray-500">({role.descripcion})</span>
            )}
          </label>
        ))}
      </div>
      <div className="flex justify-end space-x-3">
        <Button
          variant="outline"
          onClick={onClose}
        >
          Cancelar
        </Button>
        <Button
          variant="primary"
          onClick={onSave}
        >
          Guardar Cambios
        </Button>
      </div>
    </Modal>
  );
};

export default ChangeRolesModal;
