import { Router } from 'express';
import {
  createArticle,
  getAllArticles,
  getArticleDetail,
  deleteArticle,
  toggleLike,
  addComment,
  getPopularStats
} from '../controllers/articleController.js';
import { requireAuth, optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Popularity board statistics
router.get('/popular', getPopularStats);

// Feed & Details (uses optional authentication to resolve like status for logged-in users)
router.get('/', optionalAuth, getAllArticles);
router.get('/:id', optionalAuth, getArticleDetail);

// Protected actions (require valid login session)
router.post('/', requireAuth, createArticle);
router.delete('/:id', requireAuth, deleteArticle);
router.post('/:id/like', requireAuth, toggleLike);
router.post('/:id/comment', requireAuth, addComment);

export default router;
