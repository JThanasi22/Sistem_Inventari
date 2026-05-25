import { Router } from 'express';
import bcrypt from 'bcrypt';
import User, { toPublicUser } from '../models/User.js';
import { signToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'validation_error' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  if (user.status !== 'active') {
    return res.status(403).json({ error: 'account_inactive' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = signToken(user._id.toString());
  res.json({ token, user: toPublicUser(user) });
});

export default router;
