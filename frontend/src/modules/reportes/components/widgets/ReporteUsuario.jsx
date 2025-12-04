import Button from '../../../../components/ui/Button';

const ReporteUsuario = ({ 
  usuariosConEmpenos, 
  usuarioSeleccionado, 
  setUsuarioSeleccionado, 
  buscarUsuario, 
  buscandoUsuario, 
  reporteUsuario, 
  formatCurrency 
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={usuarioSeleccionado}
          onChange={(e) => setUsuarioSeleccionado(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
        >
          <option value="">Seleccione un usuario</option>
          {usuariosConEmpenos.map((usuario) => (
            <option key={usuario.id} value={usuario.identificacion}>
              {usuario.nombre} - {usuario.identificacion} {usuario.total_empenos > 0 ? `(${usuario.total_empenos} empeños)` : '(sin empeños)'}
            </option>
          ))}
        </select>
        <Button
          onClick={buscarUsuario}
          disabled={buscandoUsuario || !usuarioSeleccionado}
          variant="primary"
          size="md"
        >
          {buscandoUsuario ? 'Buscando...' : 'Buscar'}
        </Button>
      </div>
      {reporteUsuario && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h4 className="font-semibold text-blue-800 mb-2">Usuario</h4>
            <p className="text-lg text-blue-700">{reporteUsuario.usuario}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h4 className="font-semibold text-green-800 mb-2">Total Préstamos</h4>
            <p className="text-3xl font-bold text-green-700">{reporteUsuario.totalPrestamos}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h4 className="font-semibold text-purple-800 mb-2">Total Prestado</h4>
            <p className="text-3xl font-bold text-purple-700">{formatCurrency(reporteUsuario.totalPrestado)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReporteUsuario;
