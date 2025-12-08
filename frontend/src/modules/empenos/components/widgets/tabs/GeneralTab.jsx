import EmpenoForm from '../../../pages/EmpenoForm';

const GeneralTab = ({ empeno, onSuccess, onClose }) => {
  return (
    <div>
      <EmpenoForm
        empenoId={empeno.id_empeno_pk}
        onSuccess={onSuccess}
        onCancel={onClose}
        isModal={true}
        initialMode="view"
      />
    </div>
  );
};

export default GeneralTab;
