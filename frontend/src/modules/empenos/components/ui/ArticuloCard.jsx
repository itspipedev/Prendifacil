import PropTypes from 'prop-types';
import Card from '../../../../components/ui/Card';

const ArticuloCard = ({ articulo }) => {
  return (
    <Card className="p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-3">
        <div className="text-3xl">📦</div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-800">{articulo.nombre_articulo}</h4>
          <p className="text-sm text-gray-600">{articulo.tipo_articulo}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-blue-600">
            ${articulo.valor_estimado?.toLocaleString()}
          </p>
        </div>
      </div>
    </Card>
  );
};

ArticuloCard.propTypes = {
  articulo: PropTypes.object.isRequired,
};

export default ArticuloCard;
