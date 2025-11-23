 import { useForm } from 'react-hook-form';
 import { yupResolver } from '@hookform/resolvers/yup';
 import * as yup from 'yup';
 import { useState, useEffect, useMemo } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { userService } from '../services/userService';
 import { useAuth } from '../contexts/AuthContext';
 import FormField from '../components/ui/FormField';
 import Button from '../components/ui/Button';
 import LoadingSpinner from '../components/ui/LoadingSpinner';
 import ErrorMessage from '../components/ui/ErrorMessage';
 import toast from 'react-hot-toast';

const Profile = () => {
  const [changePassword, setChangePassword] = useState(false);

  const schema = useMemo(() => yup.object({
    nombre_usuario: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre es requerido'),
    correo_usuario: yup.string().email('Correo inválido').required('El correo es requerido'),
    telefono_usuario: yup.string().test('telefono', 'El teléfono debe tener entre 7 y 10 dígitos', (value) => !value || /^\d{7,10}$/.test(value)),
    direccion_usuario: yup.string(),
    ...(changePassword ? {
      current_password: yup.string().required('Contraseña actual requerida'),
      new_password: yup.string().min(6, 'Nueva contraseña debe tener al menos 6 caracteres').required('Nueva contraseña requerida'),
      confirm_password: yup.string().oneOf([yup.ref('new_password')], 'Las contraseñas no coinciden').required('Confirmación requerida'),
    } : {}),
  }), [changePassword]);
  const { user, refreshUserData } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [profileData, setProfileData] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm({
    resolver: yupResolver(schema),
    mode: 'onSubmit',
    defaultValues: {
      nombre_usuario: '',
      correo_usuario: '',
      telefono_usuario: '',
      direccion_usuario: '',
    },
  });

  useEffect(() => {
    if (user?.id) {
      const fetchUser = async () => {
        try {
          const response = await userService.getUserById(user.id);
          const userData = response.data;
          setProfileData(userData);
          reset({
            nombre_usuario: userData.nombre_usuario || '',
            correo_usuario: userData.correo_usuario || '',
            telefono_usuario: userData.telefono_usuario || '',
            direccion_usuario: userData.direccion_usuario || '',
          });
          if (userData.avatar) {
            setAvatarPreview(userData.avatar);
          }
        } catch (err) {
          setError(err.response?.data?.message || 'Error al cargar perfil');
        } finally {
          setLoading(false);
        }
      };
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [user, reset]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const onFormSubmit = async (data) => {
    try {
      setLoading(true);
      const response = await userService.updateProfile(data, avatarFile);
      await refreshUserData();
      setProfileData(response.data.usuario);
      toast.success('Perfil actualizado correctamente');
    } catch (err) {
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.message || 'Error al actualizar perfil';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              Editar Perfil
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              Modifica tus datos personales
            </p>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Nombre"
                name="nombre_usuario"
                placeholder="Ingrese su nombre completo"
                register={register}
                errors={errors}
                required
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Correo"
                type="email"
                name="correo_usuario"
                placeholder="Ingrese su correo electrónico"
                register={register}
                errors={errors}
                required
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Teléfono"
                name="telefono_usuario"
                placeholder="Ingrese su número de teléfono"
                register={register}
                errors={errors}
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Dirección"
                name="direccion_usuario"
                placeholder="Ingrese su dirección completa"
                register={register}
                errors={errors}
                className="md:col-span-2 transition-all duration-300 focus-within:shadow-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={changePassword}
                  onChange={(e) => setChangePassword(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Cambiar contraseña</span>
              </label>
            </div>

            {changePassword && (
              <div className="md:col-span-2 space-y-4">
                <FormField
                  label="Contraseña actual"
                  type="password"
                  name="current_password"
                  placeholder="Ingrese su contraseña actual"
                  register={register}
                  errors={errors}
                  required
                  className="transition-all duration-300 focus-within:shadow-md"
                />

                <FormField
                  label="Nueva contraseña"
                  type="password"
                  name="new_password"
                  placeholder="Ingrese nueva contraseña"
                  register={register}
                  errors={errors}
                  required
                  className="transition-all duration-300 focus-within:shadow-md"
                />

                <FormField
                  label="Confirmar nueva contraseña"
                  type="password"
                  name="confirm_password"
                  placeholder="Confirme nueva contraseña"
                  register={register}
                  errors={errors}
                  required
                  className="transition-all duration-300 focus-within:shadow-md"
                />
              </div>
            )}

            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700">
                Avatar
              </label>
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-500 text-2xl">{profileData?.nombre_usuario?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>


            <div className="pt-6 border-t border-gray-200">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full md:w-auto px-8 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Guardando...' : 'Actualizar Perfil'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;