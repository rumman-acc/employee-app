import { useParams, useNavigate } from 'react-router-dom';
import { useGetEmployeeQuery, useUpdateEmployeeMutation, useDeleteEmployeeMutation } from '../api/employeeApi';
import EmployeeForm from '../components/EmployeeForm';

const EmployeeDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: employee, isLoading } = useGetEmployeeQuery(id!);
  const [updateEmployee] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();

  if (isLoading) return <p>Loading...</p>;

  const handleDelete = async () => {
    await deleteEmployee(id!);
    navigate('/employees');
  };

  const handleUpdate = async (formData: any) => {
    await updateEmployee({ id: employee!.id, ...formData });
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{employee?.firstName} {employee?.lastName}</h1>
      <EmployeeForm employee={employee} onSubmit={handleUpdate} />
      <button
        onClick={handleDelete}
        className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
      >
        Delete Employee
      </button>
    </div>
  );
};

export default EmployeeDetailPage;