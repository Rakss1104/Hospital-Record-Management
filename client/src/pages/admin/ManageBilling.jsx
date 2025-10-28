import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ManageBilling = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get('/admin/appointments');
        // Filter for appointments that are not yet billed, if possible
        // This requires a join with the Billing table, which is not in the current query
        // For now, we'll just show all completed appointments as an example
        setAppointments(res.data.filter(a => a.Status === 'Completed'));
      } catch (error) {
        // Handled by interceptor
      }
    };
    fetchAppointments();
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/admin/billing', data);
      toast.success('Bill created successfully!');
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Create a New Bill</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Appointment</label>
          <select {...register('Appointment_ID', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            <option value="">-- Select Appointment --</option>
            {appointments.map(appt => (
              <option key={appt.Appointment_ID} value={appt.Appointment_ID}>
                {`${appt.Patient_Name} with Dr. ${appt.Doctor_Name} on ${appt.Appointment_Date}`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Base Fee</label>
          <input type="number" step="0.01" {...register('Base_Fee', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Additional Charges</label>
          <input type="number" step="0.01" {...register('Additional_Charges')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Payment Method</label>
          <input {...register('Payment_Method')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Payment Status</label>
          <select {...register('Payment_Status')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
          {loading ? 'Creating...' : 'Create Bill'}
        </button>
      </form>
    </div>
  );
};

export default ManageBilling;
