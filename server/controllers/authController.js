import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../middleware/auth.js';
import { nanoid } from 'nanoid';

export const register = (req, res) => {
  try {
    const { name, email, password, dob, gender, blood_group, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);
    const id = `usr_${nanoid(12)}`;

    db.prepare(`
      INSERT INTO users (
        id, name, email, password_hash, dob, gender, blood_group, phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name.trim(),
      email.toLowerCase().trim(),
      password_hash,
      dob || null,
      gender || null,
      blood_group || null,
      phone || null
    );

    const newUser = db.prepare(`
      SELECT id, name, email, dob, gender, blood_group, phone, emergency_contact_name,
             emergency_contact_phone, emergency_contact_relation, allergies, chronic_conditions, created_at
      FROM users WHERE id = ?
    `).get(id);

    const token = generateToken({ id: newUser.id, email: newUser.email, name: newUser.name });

    res.status(201).json({
      message: 'Account created successfully.',
      user: newUser,
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during account registration.' });
  }
};

export const login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide both email and password.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password_hash, ...userProfile } = user;
    const token = generateToken({ id: user.id, email: user.email, name: user.name });

    res.json({
      message: 'Login successful.',
      user: userProfile,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login.' });
  }
};

export const getMe = (req, res) => {
  try {
    const user = db.prepare(`
      SELECT id, name, email, dob, gender, blood_group, phone,
             emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
             allergies, chronic_conditions, created_at, updated_at
      FROM users WHERE id = ?
    `).get(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    res.json({ user });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ error: 'Server error fetching profile.' });
  }
};

export const updateProfile = (req, res) => {
  try {
    const {
      name, dob, gender, blood_group, phone,
      emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
      allergies, chronic_conditions
    } = req.body;

    db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        dob = COALESCE(?, dob),
        gender = COALESCE(?, gender),
        blood_group = COALESCE(?, blood_group),
        phone = COALESCE(?, phone),
        emergency_contact_name = COALESCE(?, emergency_contact_name),
        emergency_contact_phone = COALESCE(?, emergency_contact_phone),
        emergency_contact_relation = COALESCE(?, emergency_contact_relation),
        allergies = COALESCE(?, allergies),
        chronic_conditions = COALESCE(?, chronic_conditions),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      name, dob, gender, blood_group, phone,
      emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
      allergies, chronic_conditions,
      req.user.id
    );

    const updatedUser = db.prepare(`
      SELECT id, name, email, dob, gender, blood_group, phone,
             emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
             allergies, chronic_conditions, created_at, updated_at
      FROM users WHERE id = ?
    `).get(req.user.id);

    res.json({ message: 'Profile updated successfully.', user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error updating profile.' });
  }
};
