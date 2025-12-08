import Modal from '../../../../components/ui/Modal';
import UserForm from '../../pages/UserForm';

const UserDetailModal = ({ isOpen, onClose, user, onSuccess }) => {

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? 'Gestionar Usuario' : 'Nuevo Usuario'}
      size="xl"
    >
      <div className="max-h-[80vh] overflow-y-auto custom-scrollbar p-1">
        <UserForm 
          userId={user?.id_usuario_pk} 
          onSuccess={onSuccess}
          onCancel={onClose}
          isModal={true} 
          initialMode="view"
        />
      </div>
    </Modal>
  );
};

export default UserDetailModal;
