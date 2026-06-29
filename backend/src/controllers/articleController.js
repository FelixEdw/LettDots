import ArticleModel from '../models/ArticleModel.js';
import CommentModel from '../models/CommentModel.js';
import LikeModel from '../models/LikeModel.js';

export const createArticle = async (req, res) => {
  const { title, content } = req.body;
  const userId = req.user.id;

  if (!title || !content) {
    return res.status(400).json({ error: 'Judul dan isi artikel harus diisi.' });
  }

  try {
    const article = await ArticleModel.create({ userId, title, content });
    res.status(201).json({ message: 'Artikel berhasil dibuat!', article });
  } catch (err) {
    console.error('Create article error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat membuat artikel.' });
  }
};

export const getAllArticles = async (req, res) => {
  const currentUserId = req.user ? req.user.id : null;
  try {
    const articles = await ArticleModel.findAll(currentUserId);
    res.json(articles);
  } catch (err) {
    console.error('Get articles error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat mengambil artikel.' });
  }
};

export const getArticleByDomicile = async (req, res) => {
  try {
    const { domicile } = req.query;
    if (!domicile) {
      return res.status(400).json({ error: 'Parameter domicile wajib diisi' });
    }
    const currentUserId = req.user ? req.user.id : null;
    const articles = await ArticleModel.findByDomicile(domicile, currentUserId);
    res.json(articles);
  } catch (err) {
    console.error('[getArticleByDomicile] Error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
}

export const getArticleDetail = async (req, res) => {
  const { id } = req.params;
  const currentUserId = req.user ? req.user.id : null;

  try {
    const article = await ArticleModel.findById(id, currentUserId);
    if (!article) {
      return res.status(404).json({ error: 'Artikel tidak ditemukan.' });
    }

    const comments = await CommentModel.findByArticleId(id);
    res.json({ ...article, comments });
  } catch (err) {
    console.error('Get article detail error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat mengambil detail artikel.' });
  }
};

export const deleteArticle = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const article = await ArticleModel.findById(id);
    if (!article) {
      return res.status(404).json({ error: 'Artikel tidak ditemukan.' });
    }

    if (article.user_id !== userId) {
      return res.status(403).json({ error: 'Anda tidak memiliki akses untuk menghapus artikel ini.' });
    }

    await ArticleModel.delete(id);
    res.json({ message: 'Artikel berhasil dihapus.' });
  } catch (err) {
    console.error('Delete article error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat menghapus artikel.' });
  }
};

export const toggleLike = async (req, res) => {
  const { id } = req.params; 
  const userId = req.user.id;

  try {
    const article = await ArticleModel.findById(id);
    if (!article) {
      return res.status(404).json({ error: 'Artikel tidak ditemukan.' });
    }

    const exists = await LikeModel.checkLikeExists(id, userId);
    let liked = false;

    if (exists) {
      await LikeModel.unlike(id, userId);
      liked = false;
    } else {
      await LikeModel.like(id, userId);
      liked = true;
    }

    
    const updatedArticle = await ArticleModel.findById(id, userId);
    res.json({
      liked,
      likesCount: updatedArticle.likes_count
    });
  } catch (err) {
    console.error('Toggle like error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat memproses like.' });
  }
};

export const addComment = async (req, res) => {
  const { id } = req.params; 
  const { content } = req.body;
  const userId = req.user.id;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Komentar tidak boleh kosong.' });
  }

  try {
    const article = await ArticleModel.findById(id);
    if (!article) {
      return res.status(404).json({ error: 'Artikel tidak ditemukan.' });
    }

    const comment = await CommentModel.create({ articleId: id, userId, content });
    res.status(201).json({ message: 'Komentar berhasil ditambahkan!', comment });
  } catch (err) {
    console.error('Add comment error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat menambahkan komentar.' });
  }
};

export const getPopularStats = async (req, res) => {
  try {
    const popularArticles = await ArticleModel.getPopularArticles(5);
    const popularAuthors = await ArticleModel.getPopularAuthors(5);
    res.json({
      popularArticles,
      popularAuthors
    });
  } catch (err) {
    console.error('Get popular stats error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan saat mengambil statistik popularitas.' });
  }
};
