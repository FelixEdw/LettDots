import { Router } from 'express';
import authRoutes from './authRoutes.js';
import articleRoutes from './articleRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/articles', articleRoutes);

// Server health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

export default router;
