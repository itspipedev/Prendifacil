import PropTypes from 'prop-types';
import Table from '../../../../components/ui/Table.jsx';
import Button from '../../../../components/ui/Button.jsx';
import PermissionGate from '../../../../components/PermissionGate.jsx';
import Badge from '../../../../components/ui/Badge.jsx';
import { formatCurrency } from '../../models/mappers/articulo.mapper';

const ArticulosTable = ({
  articulos,
  currentPage,
  totalPages,
  paginationLoading,
  onPageChange,
  onView,
  onEdit,
  onDelete
}) => {
  const columns = [
    { key: 'id_articulo_pk', label: 'ID', sortable: true },
    { key: 'nombre_articulo', label: 'Nombre', sortable: true },
    { key: 'tipo_articulo', label: 'Tipo', sortable: true },
    {
      key: 'valor_estimado',
      label: 'Valor Estimado',
      render: (value) => formatCurrency(value),
      sortable: true
    },
    {
      key: 'estado',
      label: 'Estado',
      sortable: true,
      render: (value) => (
        <Badge variant={value === 'activo' ? 'success' : 'secondary'}>
          {value}
        </Badge>
      )
    },
    {
      key: 'usuario',
      label: 'Usuario',
      render: (value, articulo) => articulo.empeño?.usuario?.nombre_usuario || 'Sin empeño'
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (value, articulo) => (
        <div className="space-x-2">
          <Button size="sm" variant="outline" onClick={() => onView(articulo)}>
            Ver
          </Button>
          <PermissionGate permission="editar_articulos">
            <Button size="sm" variant="secondary" onClick={() => onEdit(articulo)}>
              Editar
            </Button>
          </PermissionGate>
          <PermissionGate permission="eliminar_articulos">
            <Button size="sm" variant="danger" onClick={() => onDelete(articulo)}>
              Eliminar
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  return (
    <div className="overflow-hidden rounded-lg shadow-sm border border-gray-200">
      <Table
        data={articulos}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        loading={paginationLoading}
      />
    </div>
  );
};

ArticulosTable.propTypes = {
  articulos: PropTypes.array.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  paginationLoading: PropTypes.bool,
  onPageChange: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default ArticulosTable;
