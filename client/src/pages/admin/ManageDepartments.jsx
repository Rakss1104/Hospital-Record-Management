import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CrudTable from '../../components/CrudTable';
import { toast } from 'react-hot-toast';

const ManageDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/departments');
      setDepartments(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleEdit = (department) => {
    toast('Edit functionality not implemented in this demo.');
    console.log('Edit department:', department);
  };

  const handleDelete = async (department) => {
    if (window.confirm(`Are you sure you want to delete the ${department.Department_Name} department?`)) {
      try {
        await api.delete(`/admin/departments/${department.Department_ID}`);
        toast.success('Department deleted successfully');
        fetchDepartments(); // Refresh the list
      } catch (error) {
        // Handled by interceptor
      }
    }
  };

  const columns = useMemo(() => [
    { Header: 'Department Name', accessor: 'Department_Name' },
    { Header: 'Location', accessor: 'Location' },
  ], []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Departments</h1>
        <button 
          onClick={() => toast('Add functionality not implemented yet.')}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add New Department
        </button>
      </div>
      {loading ? <p>Loading...</p> : <CrudTable columns={columns} data={departments} onEdit={handleEdit} onDelete={handleDelete} />}
    </div>
  );
};

export default ManageDepartments;
