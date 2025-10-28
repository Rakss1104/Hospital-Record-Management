import express from 'express';
import {
  getPatientProfile,
  updatePatientProfile,
  getPatientAppointments,
  bookAppointment,
  getPatientHistory
} from '../controllers/patient.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes in this file are for authenticated patients
router.use(authenticate, authorize(['patient']));

// Profile routes
router.route('/profile')
  .get(getPatientProfile)
  .put(updatePatientProfile);

// Appointment routes
router.route('/appointments')
  .get(getPatientAppointments)
  .post(bookAppointment);

// Medical history route
router.get('/history', getPatientHistory);

export default router;
