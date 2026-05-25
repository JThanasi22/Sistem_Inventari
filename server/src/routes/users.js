import { Router } from 'express';
import bcrypt from 'bcrypt';
import User, { toPublicUser } from '../models/User.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

const SALT_ROUNDS = 10;

function pickProfileFields(body) {
  const fields = {};
  if (body.name !== undefined) fields.name = String(body.name).trim();
  if (body.surname !== undefined) fields.surname = String(body.surname).trim();
  if (body.email !== undefined) fields.email = String(body.email).trim().toLowerCase();
  return fields;
}

function pickAdminFields(body) {
  const fields = pickProfileFields(body);
  if (body.role !== undefined) fields.role = body.role;
  if (body.status !== undefined) fields.status = body.status;
  return fields;
}

router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.publicUser });
});

router.patch('/me', authenticate, async (req, res) => {
  const updates = pickProfileFields(req.body);

  if (updates.name !== undefined && !updates.name) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (updates.surname !== undefined && !updates.surname) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (updates.email !== undefined && !updates.email) {
    return res.status(400).json({ error: 'validation_error' });
  }

  if (req.body.password) {
    if (String(req.body.password).length < 6) {
      return res.status(400).json({ error: 'password_too_short' });
    }
    updates.passwordHash = await bcrypt.hash(String(req.body.password), SALT_ROUNDS);
  }

  try {
    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ user: toPublicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'email_exists' });
    }
    throw err;
  }
});

router.get('/', authenticate, requireAdmin, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.json({ users: users.map((u) => toPublicUser(u)) });
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { name, surname, email, password, role, status } = req.body;

  if (!name?.trim() || !surname?.trim() || !email?.trim() || !password || !role) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (!['admin', 'manager'].includes(role)) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (status && !['active', 'inactive'].includes(status)) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'password_too_short' });
  }

  const passwordHash = await bcrypt.hash(String(password), SALT_ROUNDS);

  try {
    const user = await User.create({
      name: name.trim(),
      surname: surname.trim(),
      email: email.trim().toLowerCase(),
      role,
      status: status || 'active',
      passwordHash,
    });
    res.status(201).json({ user: toPublicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'email_exists' });
    }
    throw err;
  }
});

router.patch('/:id', authenticate, requireAdmin, async (req, res) => {
  const updates = pickAdminFields(req.body);

  if (updates.name !== undefined && !updates.name) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (updates.surname !== undefined && !updates.surname) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (updates.email !== undefined && !updates.email) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (updates.role !== undefined && !['admin', 'manager'].includes(updates.role)) {
    return res.status(400).json({ error: 'validation_error' });
  }
  if (updates.status !== undefined && !['active', 'inactive'].includes(updates.status)) {
    return res.status(400).json({ error: 'validation_error' });
  }

  if (req.body.password) {
    if (String(req.body.password).length < 6) {
      return res.status(400).json({ error: 'password_too_short' });
    }
    updates.passwordHash = await bcrypt.hash(String(req.body.password), SALT_ROUNDS);
  }

  try {
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ error: 'not_found' });
    }
    res.json({ user: toPublicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'email_exists' });
    }
    throw err;
  }
});

export default router;
