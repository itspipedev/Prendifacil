import Card from '../../../../components/ui/Card';

const StatsCards = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      <Card className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-2xl hover:scale-105 p-6">
        <div className="flex items-center">
          <div className="p-4 rounded-full bg-gradient-to-br from-blue-100 to-blue-200">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 mb-1">Total Usuarios</p>
            <p className="text-3xl font-bold text-gray-900">{data?.totalUsuarios || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-2xl hover:scale-105 p-6">
        <div className="flex items-center">
          <div className="p-4 rounded-full bg-gradient-to-br from-green-100 to-green-200">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 mb-1">Total Empeños</p>
            <p className="text-3xl font-bold text-gray-900">{data?.totalEmpeños || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-2xl hover:scale-105 p-6">
        <div className="flex items-center">
          <div className="p-4 rounded-full bg-gradient-to-br from-purple-100 to-purple-200">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 mb-1">Préstamos Activos</p>
            <p className="text-3xl font-bold text-gray-900">{data?.prestamosActivos || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-2xl hover:scale-105 p-6">
        <div className="flex items-center">
          <div className="p-4 rounded-full bg-gradient-to-br from-yellow-100 to-yellow-200">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 mb-1">Monto Total</p>
            <p className="text-3xl font-bold text-gray-900">${data?.montoTotal?.toLocaleString() || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-2xl hover:scale-105 p-6">
        <div className="flex items-center">
          <div className="p-4 rounded-full bg-gradient-to-br from-red-100 to-red-200">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600 mb-1">Intereses Generados</p>
            <p className="text-3xl font-bold text-gray-900">${data?.interesesGenerados?.toLocaleString() || 0}</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StatsCards;
