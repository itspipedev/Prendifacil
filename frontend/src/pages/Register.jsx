import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import FormField from '../components/ui/FormField';
import Card from '../components/ui/Card';
import ErrorMessage from '../components/ui/ErrorMessage';

const schema = yup.object().shape({
  name: yup.string().required('Nombre es requerido'),
  identificacion: yup.string().required('Identificación es requerida'),
  email: yup.string().email('Email inválido').required('Email es requerido'),
  password: yup.string().min(6, 'Contraseña debe tener al menos 6 caracteres').required('Contraseña es requerida'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Las contraseñas no coinciden').required('Confirmar contraseña es requerida'),
  avatar: yup.mixed().optional(),
});

const Register = () => {
  const { register: registerUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    const { confirmPassword: _, avatar, ...userData } = data;
    userData.avatar = avatar ? avatar[0] : undefined;
    const result = await registerUser(userData);
    if (result.success) {
      navigate('/login');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100">
      <Card className="w-full max-w-md p-8 shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm border-0 transition-all duration-500 ease-in-out hover:shadow-3xl">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800 tracking-tight">Registro</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            label="Nombre Completo"
            type="text"
            placeholder="Ingresa tu nombre completo"
            name="name"
            register={register}
            errors={errors}
            required
          />
          <FormField
            label="Identificación"
            type="text"
            placeholder="Ingresa tu identificación"
            name="identificacion"
            register={register}
            errors={errors}
            required
          />
          <FormField
            label="Correo Electrónico"
            type="email"
            placeholder="Ingresa tu email"
            name="email"
            register={register}
            errors={errors}
            required
          />
          <FormField
            label="Contraseña"
            type="password"
            placeholder="Crea una contraseña segura"
            name="password"
            register={register}
            errors={errors}
            required
          />
          <FormField
            label="Confirmar Contraseña"
            type="password"
            placeholder="Confirma tu contraseña"
            name="confirmPassword"
            register={register}
            errors={errors}
            required
          />
          <FormField
            label="Avatar (opcional)"
            type="file"
            name="avatar"
            register={register}
            errors={errors}
            accept="image/*"
          />
          <Button
            type="submit"
            className="w-full mt-6"
            disabled={isSubmitting}
            size="lg"
          >
            {isSubmitting ? 'Registrando...' : 'Registrarse'}
          </Button>
        </form>
        <p className="text-center mt-6 text-gray-600">
          ¿Ya tienes cuenta? <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">Inicia Sesión</Link>
        </p>
      </Card>
    </div>
  );
};

export default Register;