import { useEffect } from 'react';
import Modal from '../../../../components/ui/Modal';
import UserForm from '../../pages/UserForm';

const UserFormModal = ({ isOpen, onClose, onSuccess, user }) => {
  // Reset form state when modal opens/closes or user changes
  // Since UserForm handles its own state and fetching based on URL params usually,
  // we might need to adapt UserForm to accept props or we need to refactor UserForm.
  // However, looking at UserForm, it uses useParams. 
  // To make it work in a modal without changing UserForm too much, we might need to 
  // refactor UserForm to accept `initialData` or `userId` as props instead of relying solely on useParams.
  // BUT, the plan said "Create a new component that wraps the logic of UserForm.jsx".
  // Let's look at UserForm again. It fetches data if `id` is present.
  // We should probably refactor UserForm to be a presentational component or 
  // make it accept props. 
  // A better approach for now to avoid breaking existing pages (if used elsewhere) 
  // is to make a wrapper that mocks the router context or better yet, 
  // let's modify UserForm to accept `userId` prop and use that if available, falling back to useParams.
  
  // Wait, I can't easily modify UserForm to work perfectly without changing it.
  // Let's assume I will modify UserForm to accept `userId` and `onSuccess` callback.
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? 'Editar Usuario' : 'Nuevo Usuario'}
      size="xl"
    >
      <div className="max-h-[80vh] overflow-y-auto custom-scrollbar p-1">
        <UserForm 
          userId={user?.id_usuario_pk} 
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

export default UserFormModal;
