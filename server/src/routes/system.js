import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { triggerShutdown } from '../shutdown.js';

const router = Router();

router.post('/shutdown', authenticate, requireAdmin, (req, res) => {
  res.json({ ok: true });
  triggerShutdown();
});

export default router;
