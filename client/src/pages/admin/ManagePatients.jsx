import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CrudTable from '../../components/CrudTable';
import { toast } from 'react-hot-toast';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/patients');
      setPatients(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleEdit = (patient) => {
    toast('Edit functionality not implemented in this demo.');
    console.log('Edit patient:', patient);
  };

  const handleDelete = async (patient) => {
    if (window.confirm(`Are you sure you want to delete the patient ${patient.Name}?`)) {
      try {
        await api.delete(`/admin/patients/${patient.Patient_ID}`);
        toast.success('Patient deleted successfully');
        fetchPatients(); // Refresh the list
      } catch (error) {
        // Handled by interceptor
      }
    }
  };

  const columns = useMemo(() => [
    { Header: 'Name', accessor: 'Name' },
    { Header: 'Email', accessor: 'Email' },
    { Header: 'Gender', accessor: 'Gender' },
    { Header: 'Contact No', accessor: 'Contact_No' },
  ], []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Patients</h1>
        <button 
          onClick={() => toast('Add functionality not implemented yet.')}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add New Patient
        </button>
      </div>
      {loading ? <p>Loading...</p> : <CrudTable columns={columns} data={patients} onEdit={handleEdit} onDelete={handleDelete} />}
    </div>
  );
};

export default ManagePatients;
