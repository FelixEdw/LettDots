import { Router } from 'express';
import {
  createArticle,
  getAllArticles,
  getArticleDetail,
  getArticleByDomicile,
  deleteArticle,
  toggleLike,
  addComment,
  getPopularStats
} from '../controllers/articleController.js';
import { requireAuth, optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();


router.get('/popular', getPopularStats);


router.get('/', optionalAuth, getAllArticles);
router.get('/search', optionalAuth, getArticleByDomicile);
router.get('/:id', optionalAuth, getArticleDetail);


router.post('/', requireAuth, createArticle);
router.delete('/:id', requireAuth, deleteArticle);
router.post('/:id/like', requireAuth, toggleLike);
router.post('/:id/comment', requireAuth, addComment);

export default router;
