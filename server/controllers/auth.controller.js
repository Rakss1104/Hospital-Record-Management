import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '1d' }
  );
};

export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Please provide email, password, and role' });
    }

    // Check if the role is valid
    if (!['patient', 'doctor', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Check if user exists
    const [user] = await pool.query(
      `SELECT * FROM ${role} WHERE Email = ?`,
      [email]
    );

    if (user.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const userData = user[0];

    // Verify password
    const isMatch = await bcrypt.compare(password, userData.Password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = generateToken(userData[`${role}_id`], role);

    // Remove password from response
    const { Password, ...userWithoutPassword } = userData;

    res.json({
      success: true,
      token,
      user: {
        ...userWithoutPassword,
        role
      }
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, ...rest } = req.body;

    // Check required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Only allow patient registration through this endpoint
    if (role !== 'patient') {
      return res.status(403).json({ message: 'Unauthorized registration' });
    }

    // Check if user already exists
    const [existingUser] = await pool.query(
      'SELECT * FROM patient WHERE Email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert new patient
    const [result] = await pool.query(
      `INSERT INTO patient 
       (First_Name, Last_Name, Email, Password, Date_Of_Birth, Gender, Phone, Address, Blood_Type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        firstName,
        lastName,
        email,
        hashedPassword,
        rest.dateOfBirth || null,
        rest.gender || null,
        rest.phone || null,
        rest.address || null,
        rest.bloodType || null
      ]
    );

    // Generate token
    const token = generateToken(result.insertId, 'patient');

    // Get the newly created user
    const [newUser] = await pool.query(
      'SELECT * FROM patient WHERE Patient_ID = ?',
      [result.insertId]
    );

    const { Password: _, ...userWithoutPassword } = newUser[0];

    res.status(201).json({
      success: true,
      token,
      user: {
        ...userWithoutPassword,
        role: 'patient'
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const { id, role } = req.user;

    const [user] = await pool.query(
      `SELECT * FROM ${role} WHERE ${role}_id = ?`,
      [id]
    );

    if (user.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { Password, ...userWithoutPassword } = user[0];

    res.json({
      success: true,
      user: {
        ...userWithoutPassword,
        role
      }
    });
  } catch (error) {
    next(error);
  }
};
