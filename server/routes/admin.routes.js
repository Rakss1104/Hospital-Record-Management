import express from 'express';
import {
  getAllDoctors, createDoctor, updateDoctor, deleteDoctor,
  getAllDepartments, createDepartment, updateDepartment, deleteDepartment,
  getAllPatients, createPatient, updatePatient, deletePatient,
  getAllAppointments, // <-- Import the new controller function
  scheduleAppointment,
  createBill,
  getAuditLog
} from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected and for admins only
router.use(authenticate, authorize(['admin']));

// Doctor management
router.route('/doctors')
  .get(getAllDoctors)
  .post(createDoctor);
router.route('/doctors/:id')
  .put(updateDoctor)
  .delete(deleteDoctor);

// Department management
router.route('/departments')
  .get(getAllDepartments)
  .post(createDepartment);
router.route('/departments/:id')
  .put(updateDepartment)
  .delete(deleteDepartment);

// Patient management
router.route('/patients')
  .get(getAllPatients)
  .post(createPatient);
router.route('/patients/:id')
  .put(updatePatient)
  .delete(deletePatient);

// Appointment scheduling
router.route('/appointments')
  .get(getAllAppointments) // <-- Add the GET route
  .post(scheduleAppointment);

// Billing management
router.post('/billing', createBill);

// Audit log
router.get('/audit-log', getAuditLog);

export default router;
