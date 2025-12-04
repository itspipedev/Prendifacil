import Button from '../../../../components/ui/Button';

const ArticuloInput = ({ articulos, setArticulos }) => {
  const addArticulo = () => {
    setArticulos([...articulos, { nombre_articulo: '', tipo_articulo: '', valor_estimado: '' }]);
  };

  const removeArticulo = (index) => {
    if (articulos.length > 1) {
      setArticulos(articulos.filter((_, i) => i !== index));
    }
  };

  const updateArticulo = (index, field, value) => {
    const updatedArticulos = articulos.map((articulo, i) =>
      i === index ? { ...articulo, [field]: value } : articulo
    );
    setArticulos(updatedArticulos);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <label className="block text-lg font-semibold text-gray-800">
          Artículos <span className="text-red-500">*</span>
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addArticulo}
          className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
        >
          Agregar Artículo
        </Button>
      </div>
      <div className="space-y-6">
        {articulos.map((articulo, index) => (
          <div key={index} className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Artículo {index + 1}</h3>
              {articulos.length > 1 && (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => removeArticulo(index)}
                  className="shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  Remover
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Artículo
                </label>
                <input
                  type="text"
                  value={articulo.nombre_articulo}
                  onChange={(e) => updateArticulo(index, 'nombre_articulo', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                  placeholder="Ej: Reloj de oro"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo del Artículo
                </label>
                <select
                  value={articulo.tipo_articulo}
                  onChange={(e) => updateArticulo(index, 'tipo_articulo', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                >
                  <option value="">Seleccionar tipo</option>
                  <option value="oro">Oro</option>
                  <option value="plata">Plata</option>
                  <option value="electrónicos">Electrónicos</option>
                  <option value="joyas">Joyas</option>
                  <option value="vehículos">Vehículos</option>
                  <option value="otros">Otros</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor Estimado
                </label>
                <input
                  type="number"
                  value={articulo.valor_estimado}
                  onChange={(e) => updateArticulo(index, 'valor_estimado', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                  placeholder="Ej: 150000"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ArticuloInput;
