import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { Employee } from '../types/Employee';

const schema = yup.object().shape({
  firstName: yup.string().required(),
  lastName: yup.string().required(),
  email: yup.string().email().required(),
  phone: yup.string().required(),
});

const EmployeeForm = ({
  employee,
  onSubmit,
}: {
  employee?: Employee;
  onSubmit: (data: any) => void;
}) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: employee || {},
    resolver: yupResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input {...register('firstName')} placeholder="First Name" className="border p-2 rounded w-full" />
      {errors.firstName && <p className="text-red-500">{errors.firstName.message}</p>}
      <input {...register('lastName')} placeholder="Last Name" className="border p-2 rounded w-full" />
      {errors.lastName && <p className="text-red-500">{errors.lastName.message}</p>}
      <input {...register('email')} placeholder="Email" className="border p-2 rounded w-full" />
      {errors.email && <p className="text-red-500">{errors.email.message}</p>}
      <input {...register('phone')} placeholder="Phone" className="border p-2 rounded w-full" />
      {errors.phone && <p className="text-red-500">{errors.phone.message}</p>}
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Submit</button>
    </form>
  );
};

export default EmployeeForm;