import PropTypes from 'prop-types';
import Table from '../../../../components/ui/Table.jsx';
import Button from '../../../../components/ui/Button.jsx';
import PermissionGate from '../../../../components/PermissionGate.jsx';
import Badge from '../../../../components/ui/Badge.jsx';
import { formatCurrency, formatDate } from '../../models/mappers/prestamo.mapper';

const PrestamosTable = ({
  prestamos,
  currentPage,
  totalPages,
  onPageChange,
  onView,
  onEdit,
  onDelete
}) => {
  const columns = [
    { key: 'id_prestamo_pk', label: 'ID', sortable: true },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (value, prestamo) => prestamo.empeño?.usuario?.nombre_usuario || 'N/A'
    },
    {
      key: 'monto_prestamo',
      label: 'Monto',
      render: (value) => formatCurrency(value),
      sortable: true
    },
    {
      key: 'fecha_inicio',
      label: 'Fecha Inicio',
      render: (value) => formatDate(value)
    },
    {
      key: 'fecha_fin',
      label: 'Fecha Fin',
      render: (value) => value ? formatDate(value) : 'N/A'
    },
    {
      key: 'estado',
      label: 'Estado',
      sortable: true,
      render: (value) => {
        const variants = {
          pendiente: 'warning',
          pagado: 'success',
          vencido: 'danger'
        };
        return <Badge variant={variants[value] || 'secondary'}>{value}</Badge>;
      }
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, prestamo) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => onView(prestamo)}>
            Ver
          </Button>
          <PermissionGate permission="editar_prestamos">
            <Button size="sm" variant="secondary" onClick={() => onEdit(prestamo)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_prestamos">
            <Button size="sm" variant="danger" onClick={() => onDelete(prestamo)}>
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <Table
        data={prestamos}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
};

PrestamosTable.propTypes = {
  prestamos: PropTypes.array.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default PrestamosTable;
