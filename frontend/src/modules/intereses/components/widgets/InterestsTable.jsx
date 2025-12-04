import PropTypes from 'prop-types';
import Table from '../../../../components/ui/Table.jsx';
import Button from '../../../../components/ui/Button.jsx';
import PermissionGate from '../../../../components/PermissionGate.jsx';
import { formatCurrency, formatDate } from '../../models/mappers/interest.mapper';
import { useNavigate } from 'react-router-dom';

const InterestsTable = ({
  interests,
  currentPage,
  totalPages,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onStatusUpdate
}) => {
  const columns = [
    { key: 'id_interes_pk', label: 'ID', sortable: true },
    {
      key: 'empeño.usuario.nombre_usuario',
      label: 'Cliente',
      render: (value, interest) => interest.empeño?.usuario?.nombre_usuario || 'N/A'
    },
    {
      key: 'empeño.usuario.identificacion',
      label: 'Identificación',
      render: (value, interest) => interest.empeño?.usuario?.identificacion || 'N/A'
    },
    { key: 'mes_interes', label: 'Mes', sortable: true },
    {
      key: 'valor_interes',
      label: 'Valor',
      sortable: true,
      render: (value) => formatCurrency(value)
    },
    {
      key: 'estado',
      label: 'Estado',
      sortable: true,
      render: (value) => {
        const variants = {
          generado: 'info',
          pendiente: 'warning',
          pagado: 'success'
        };
        return <Badge variant={variants[value] || 'secondary'}>{value}</Badge>;
      }
    },
    {
      key: 'fecha_calculada',
      label: 'Fecha Cálculo',
      render: (value) => value ? formatDate(value) : 'N/A'
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, interest) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onView(interest)}
            className="text-blue-600 hover:bg-blue-50"
          >
            Ver
          </Button>
          <PermissionGate permission="gestionar_intereses">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onEdit(interest)}
            >
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="gestionar_intereses">
            <Button
              size="sm"
              variant="danger"
              onClick={() => onDelete(interest)}
            >
              Eliminar
            </Button>
          </PermissionGate>
          {interest.estado === 'generado' && (
            <PermissionGate permission="gestionar_intereses">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onStatusUpdate(interest, 'pendiente')}
              >
                Pendiente
              </Button>
            </PermissionGate>
          )}
          {interest.estado === 'pendiente' && (
            <PermissionGate permission="gestionar_intereses">
              <Button
                size="sm"
                variant="primary"
                onClick={() => onStatusUpdate(interest, 'pagado')}
              >
                Pagado
              </Button>
            </PermissionGate>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="mt-8">
      <Table
        data={interests}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        loading={false}
      />
    </div>
  );
};

InterestsTable.propTypes = {
  interests: PropTypes.array.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onStatusUpdate: PropTypes.func.isRequired,
};

export default InterestsTable;
