import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import Table from '../../../../components/ui/Table.jsx';
import Button from '../../../../components/ui/Button.jsx';
import PermissionGate from '../../../../components/PermissionGate.jsx';
import Badge from '../../../../components/ui/Badge.jsx';

const EmpenosTable = ({
  empenos,
  currentPage,
  totalPages,
  onPageChange,
  onManage,
  onDelete
}) => {
  const navigate = useNavigate();
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO');
  };

  const columns = [
    { key: 'id_empeno_pk', label: 'ID', sortable: true },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (value, empeno) => empeno.usuario?.nombre_usuario || 'N/A'
    },
    {
      key: 'valor_total',
      label: 'Valor Total',
      render: (value) => formatCurrency(value),
      sortable: true
    },
    {
      key: 'fecha_empeno',
      label: 'Fecha Empeño',
      render: (value) => formatDate(value)
    },
    {
      key: 'articulos_count',
      label: 'Artículos',
      render: (value, empeno) => empeno.articulos?.length || 0
    },
    {
      key: 'prestamo',
      label: 'Préstamos',
      render: (value, empeno) => empeno.prestamos && empeno.prestamos.length > 0 ? `${empeno.prestamos.length} préstamo(s)` : 'No'
    },
    {
      key: 'estado',
      label: 'Estado',
      sortable: true,
      render: (value) => {
        const variants = {
          activo: 'info',
          completado: 'success',
          vencido: 'danger',
          pendiente: 'warning'
        };
        return <Badge variant={variants[value] || 'secondary'}>{value}</Badge>;
      }
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, empeno) => (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => onManage(empeno)}
            className="hover:scale-105 transition-transform duration-200"
          >
            Gestionar
          </Button>
          <PermissionGate permission="eliminar_empenos">
            <Button
              size="sm"
              variant="danger"
              onClick={() => onDelete(empeno)}
              className="hover:scale-105 transition-transform duration-200"
            >
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
      <Table
        data={empenos}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        className="shadow-none border-none"
      />
    </div>
  );
};

EmpenosTable.propTypes = {
  empenos: PropTypes.array.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onManage: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default EmpenosTable;
