import Modal from '../../../../components/ui/Modal';
import RoleForm from '../../pages/RoleForm';

const RoleFormModal = ({ isOpen, onClose, onSuccess, role }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={role ? 'Editar Rol' : 'Nuevo Rol'}
      size="lg"
    >
      <div className="max-h-[80vh] overflow-y-auto custom-scrollbar p-1">
        <RoleForm 
          roleId={role?.id_rol_pk} 
          onSuccess={() => {
            onSuccess();
            onClose();
          }}
          isModal={true}
        />
      </div>
    </Modal>
  );
};

export default RoleFormModal;
