import PropTypes from 'prop-types';
import Table from '../../../../components/ui/Table.jsx';
import Button from '../../../../components/ui/Button.jsx';
import Badge from '../../../../components/ui/Badge.jsx';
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
    { 
      key: 'id_interes_pk', 
      label: 'ID', 
      sortable: true,
      render: (value) => <span className="font-mono text-gray-500">#{value}</span>
    },
    {
      key: 'empeño.usuario.nombre_usuario',
      label: 'Cliente',
      render: (value, interest) => (
        <div>
          <p className="font-medium text-gray-900">{interest.empeño?.usuario?.nombre_usuario || 'N/A'}</p>
          <p className="text-xs text-gray-500">{interest.empeño?.usuario?.identificacion || 'N/A'}</p>
        </div>
      )
    },
    { 
      key: 'mes_interes', 
      label: 'Mes', 
      sortable: true,
      render: (value) => <span className="font-medium text-gray-700">{value}</span>
    },
    {
      key: 'valor_interes',
      label: 'Valor',
      sortable: true,
      render: (value) => <span className="font-bold text-gray-900">{formatCurrency(value)}</span>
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
        return (
          <Badge variant={variants[value] || 'secondary'} className="uppercase tracking-wider text-[10px]">
            {value}
          </Badge>
        );
      }
    },
    {
      key: 'fecha_calculada',
      label: 'Fecha Cálculo',
      render: (value) => <span className="text-sm text-gray-500">{value ? formatDate(value) : 'N/A'}</span>
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, interest) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onView(interest)}
            className="text-gray-600 hover:text-blue-600 border-gray-200 hover:border-blue-200"
            title="Ver Detalle"
          >
            Ver
          </Button>
          
          <PermissionGate permission="gestionar_intereses">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(interest)}
              className="text-gray-600 hover:text-orange-600 border-gray-200 hover:border-orange-200"
              title="Editar"
            >
              Editar
            </Button>
          </PermissionGate>

          {interest.estado === 'pendiente' && (
            <PermissionGate permission="gestionar_intereses">
              <Button
                size="sm"
                variant="primary"
                onClick={() => onStatusUpdate(interest, 'pagado')}
                className="bg-green-600 hover:bg-green-700 text-white border-transparent shadow-sm"
              >
                Pagar
              </Button>
            </PermissionGate>
          )}

          {interest.estado === 'generado' && (
            <PermissionGate permission="gestionar_intereses">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onStatusUpdate(interest, 'pendiente')}
                className="text-xs"
              >
                Activar
              </Button>
            </PermissionGate>
          )}
          
          <PermissionGate permission="gestionar_intereses">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDelete(interest)}
              className="text-red-500 hover:text-red-700 border-red-100 hover:border-red-200 hover:bg-red-50"
              title="Eliminar"
            >
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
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
