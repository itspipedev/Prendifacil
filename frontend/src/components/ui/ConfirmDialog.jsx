import React from 'react';
import PropTypes from 'prop-types';
import Modal from './Modal';
import Button from './Button';

const ConfirmDialog = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  ...props
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title} size="sm" {...props}>
      <p className="mb-6 text-gray-700 leading-relaxed text-base">{message}</p>
      <div className="flex justify-end space-x-3">
        <Button variant="secondary" onClick={onCancel}>
          {cancelText}
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  title: PropTypes.string,
  message: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
};

export default ConfirmDialog;