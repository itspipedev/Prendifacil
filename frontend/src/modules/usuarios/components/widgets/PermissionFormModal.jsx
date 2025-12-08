import Modal from '../../../../components/ui/Modal';
import PermissionForm from '../../pages/PermissionForm';

const PermissionFormModal = ({ isOpen, onClose, onSuccess, permission }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={permission ? 'Editar Permiso' : 'Nuevo Permiso'}
      size="md"
    >
      <div className="max-h-[80vh] overflow-y-auto custom-scrollbar p-1">
        <PermissionForm 
          permissionId={permission?.id_permiso_pk} 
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

export default PermissionFormModal;
