import PropTypes from 'prop-types';
import Table from '../../../../components/ui/Table.jsx';
import { formatCurrency, formatDate } from '../../models/mappers/pago.mapper';

const PagosTable = ({ pagos }) => {
  const columns = [
    { key: 'id_pago_pk', label: 'ID' },
    { key: 'fecha_pago', label: 'Fecha', render: (value) => formatDate(value) },
    { key: 'monto_pago', label: 'Monto', render: (value) => formatCurrency(value) },
    { key: 'tipo_pago', label: 'Tipo', render: (value) => <span className="capitalize">{value}</span> },
    { key: 'metodo_pago', label: 'Método', render: (value) => <span className="capitalize">{value}</span> },
    { key: 'usuario', label: 'Usuario', render: (_, pago) => pago.prestamo?.empeño?.usuario?.nombre_usuario || 'N/A' },
    { key: 'prestamo_id', label: 'Préstamo ID', render: (_, pago) => pago.prestamo?.id_prestamo_pk || 'N/A' },
  ];

  return (
    <Table
      data={pagos}
      columns={columns}
    />
  );
};

PagosTable.propTypes = {
  pagos: PropTypes.array.isRequired,
};

export default PagosTable;
