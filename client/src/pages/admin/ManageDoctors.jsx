import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CrudTable from '../../components/CrudTable';
import { toast } from 'react-hot-toast';
// Modal and Form components would be created for Add/Edit functionality
// For simplicity, this example focuses on displaying and deleting data.

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/doctors');
      setDoctors(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleEdit = (doctor) => {
    // This would open a modal with a form to edit the doctor
    toast('Edit functionality not implemented in this demo.');
    console.log('Edit doctor:', doctor);
  };

  const handleDelete = async (doctor) => {
    if (window.confirm(`Are you sure you want to delete Dr. ${doctor.Name}?`)) {
      try {
        await api.delete(`/admin/doctors/${doctor.Doctor_ID}`);
        toast.success('Doctor deleted successfully');
        fetchDoctors(); // Refresh the list
      } catch (error) {
        // Handled by interceptor
      }
    }
  };

  const columns = useMemo(() => [
    { Header: 'Name', accessor: 'Name' },
    { Header: 'Email', accessor: 'Email' },
    { Header: 'Specialization', accessor: 'Specialization' },
    { Header: 'Available', accessor: 'Available' },
  ], []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Doctors</h1>
        <button 
          onClick={() => toast('Add functionality not implemented yet.')}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add New Doctor
        </button>
      </div>
      {loading ? <p>Loading...</p> : <CrudTable columns={columns} data={doctors} onEdit={handleEdit} onDelete={handleDelete} />}
    </div>
  );
};

export default ManageDoctors;
