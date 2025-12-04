import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { pagoService } from '../services/pagoService';
import { pagoSchema } from '../models/schemas/pago.schema';
import Button from '../../../components/ui/Button.jsx';
import PrestamoSelector from '../components/widgets/PrestamoSelector';
import PaymentForm from '../components/widgets/PaymentForm';
import toast from 'react-hot-toast';

const RegistrarPago = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPrestamoId = searchParams.get('prestamoId');
  
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    resolver: yupResolver(pagoSchema),
    defaultValues: {
      id_prestamo_fk: preselectedPrestamoId || '',
      monto_pago: '',
      tipo_pago: 'interes',
      metodo_pago: 'efectivo',
      notas: ''
    }
  });

  const onFormSubmit = async (data) => {
    try {
      setLoading(true);
      await pagoService.registrarPago(data);
      toast.success('Pago registrado exitosamente');
      navigate('/pagos');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar pago');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-xl p-8 border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Registrar Nuevo Pago</h1>
        
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            
          <PrestamoSelector 
            register={register} 
            errors={errors} 
            setValue={setValue} 
            preselectedPrestamoId={preselectedPrestamoId}
          />

          <PaymentForm 
            register={register} 
            errors={errors} 
          />

          <div className="pt-4">
            <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
                {loading ? 'Registrando...' : 'Registrar Pago'}
            </Button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default RegistrarPago;
