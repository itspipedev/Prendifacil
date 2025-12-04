import { Link } from 'react-router-dom';
import { useLogin } from '../hooks/useLogin';
import Button from '../../../components/ui/Button.jsx';
import FormField from '../../../components/ui/FormField.jsx';
import Card from '../../../components/ui/Card.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';

const Login = () => {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    onSubmit,
    authLoading
  } = useLogin();

  if (authLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100">
      <Card className="w-full max-w-md p-8 shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800 tracking-tight">Iniciar Sesión</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            label="Correo Electrónico"
            type="text"
            placeholder="Ingresa tu email o identificación"
            name="identificacion"
            register={register}
            errors={errors}
            required
          />
          <FormField
            label="Contraseña"
            type="password"
            placeholder="Ingresa tu contraseña"
            name="password"
            register={register}
            errors={errors}
            required
          />
          <Button
            type="submit"
            className="w-full mt-6"
            disabled={isSubmitting}
            size="lg"
          >
            {isSubmitting ? 'Iniciando...' : 'Iniciar Sesión'}
          </Button>
        </form>
        <p className="text-center mt-6 text-gray-600">
          ¿No tienes cuenta? <Link to="/register" className="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">Regístrate</Link>
        </p>
      </Card>
    </div>
  );
};

export default Login;