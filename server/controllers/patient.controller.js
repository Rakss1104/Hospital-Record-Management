import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

// @desc    Get patient's profile
// @route   GET /api/patients/profile
// @access  Private (Patient)
export const getPatientProfile = async (req, res, next) => {
  try {
    // The user object is attached by the 'authenticate' middleware
    const { Password, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient's profile
// @route   PUT /api/patients/profile
// @access  Private (Patient)
export const updatePatientProfile = async (req, res, next) => {
  try {
    const patientId = req.user.Patient_ID;
    const { Name, Email, Contact_No, Address, Password } = req.body;

    let hashedPassword = null;
    if (Password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(Password, salt);
    }

    const [result] = await pool.query(
      `UPDATE Patient SET 
        Name = COALESCE(?, Name),
        Email = COALESCE(?, Email),
        Contact_No = COALESCE(?, Contact_No),
        Address = COALESCE(?, Address),
        Password = COALESCE(?, Password)
      WHERE Patient_ID = ?`,
      [Name, Email, Contact_No, Address, hashedPassword, patientId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const [updatedUser] = await pool.query('SELECT * FROM Patient WHERE Patient_ID = ?', [patientId]);
    const { Password: _, ...userWithoutPassword } = updatedUser[0];

    res.json({ message: 'Profile updated successfully', user: userWithoutPassword });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient's upcoming appointments
// @route   GET /api/patients/appointments
// @access  Private (Patient)
export const getPatientAppointments = async (req, res, next) => {
  try {
    const patientId = req.user.Patient_ID;
    const [appointments] = await pool.query(
      `SELECT a.*, d.Name as Doctor_Name, d.Specialization 
       FROM Appointment a 
       LEFT JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       WHERE a.Patient_ID = ? AND a.Appointment_Date >= CURDATE() AND a.Status = 'Scheduled'
       ORDER BY a.Appointment_Date, a.Appointment_Time`,
      [patientId]
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// @desc    Book a new appointment
// @route   POST /api/patients/appointments
// @access  Private (Patient)
export const bookAppointment = async (req, res, next) => {
  try {
    const patientId = req.user.Patient_ID;
    const { Appointment_Date, Appointment_Time, Doctor_ID } = req.body;

    if (!Appointment_Date || !Appointment_Time || !Doctor_ID) {
      return res.status(400).json({ message: 'Date, time, and doctor are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO Appointment (Appointment_Date, Appointment_Time, Patient_ID, Doctor_ID) VALUES (?, ?, ?, ?)',
      [Appointment_Date, Appointment_Time, patientId, Doctor_ID]
    );

    res.status(201).json({ message: 'Appointment booked successfully', appointmentId: result.insertId });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient's medical history using the stored procedure
// @route   GET /api/patients/history
// @access  Private (Patient)
export const getPatientHistory = async (req, res, next) => {
  try {
    const patientId = req.user.Patient_ID;
    const [history] = await pool.query('CALL get_patient_history(?)', [patientId]);
    
    // The result from a stored procedure call is often nested in an array
    res.json(history[0]);
  } catch (error) {
    next(error);
  }
};
