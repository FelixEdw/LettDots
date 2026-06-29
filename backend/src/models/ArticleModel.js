import db from './db.js';

export const ArticleModel = {
  create: async ({ userId, title, content }) => {
    const query = 'INSERT INTO articles (user_id, title, content) VALUES (?, ?, ?)';
    const [result] = await db.execute(query, [userId, title, content]);
    return { id: result.insertId, userId, title, content };
  },

  findAll: async (currentUserId = null) => {
    const query = `
      SELECT 
        a.id, a.title, a.content, a.created_at, a.user_id,
        u.full_name AS author_name, u.domicile AS author_domicile,
        (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) AS likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.article_id = a.id) AS comments_count,
        (CASE WHEN ? IS NOT NULL AND EXISTS(SELECT 1 FROM likes l WHERE l.article_id = a.id AND l.user_id = ?) THEN 1 ELSE 0 END) AS is_liked
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
    `;
    const [rows] = await db.execute(query, [currentUserId, currentUserId]);
    return rows;
  },

  findById: async (id, currentUserId = null) => {
    const query = `
      SELECT 
        a.id, a.title, a.content, a.created_at, a.user_id,
        u.full_name AS author_name, u.domicile AS author_domicile, u.email AS author_email,
        (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) AS likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.article_id = a.id) AS comments_count,
        (CASE WHEN ? IS NOT NULL AND EXISTS(SELECT 1 FROM likes l WHERE l.article_id = a.id AND l.user_id = ?) THEN 1 ELSE 0 END) AS is_liked
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.id = ?
    `;
    const [rows] = await db.execute(query, [currentUserId, currentUserId, id]);
    return rows[0] || null;
  },

  findByDomicile: async (domicile, currentUserId = null) => {
    const query = `
      SELECT 
        a.id, a.title, a.content, a.created_at, a.user_id,
        u.full_name AS author_name, u.domicile AS author_domicile,
        (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) AS likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.article_id = a.id) AS comments_count,
        (CASE WHEN ? IS NOT NULL AND EXISTS(SELECT 1 FROM likes l WHERE l.article_id = a.id AND l.user_id = ?) THEN 1 ELSE 0 END) AS is_liked
      FROM articles a
      JOIN users u ON a.user_id = u.id
      WHERE u.domicile LIKE ?
      ORDER BY a.created_at DESC
    `;
    const [rows] = await db.execute(query, [
    currentUserId,
    currentUserId,
    `%${domicile}%`
]);
    return rows;
  },

  delete: async (id) => {
    const [result] = await db.execute('DELETE FROM articles WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  
  getPopularArticles: async (limit = 5) => {
    const query = `
      SELECT 
        a.id, a.title, a.created_at,
        u.full_name AS author_name,
        (SELECT COUNT(*) FROM likes l WHERE l.article_id = a.id) AS likes_count
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY likes_count DESC, a.created_at DESC
      LIMIT ?
    `;
    const [rows] = await db.query(query, [limit]);
    return rows;
  },

  
  getPopularAuthors: async (limit = 5) => {
    const query = `
      SELECT 
        u.id, u.full_name, u.domicile,
        COUNT(DISTINCT a.id) AS total_articles,
        COUNT(l.id) AS total_likes
      FROM users u
      LEFT JOIN articles a ON u.id = a.user_id
      LEFT JOIN likes l ON a.id = l.article_id
      GROUP BY u.id, u.full_name, u.domicile
      ORDER BY total_likes DESC, total_articles DESC
      LIMIT ?
    `;
    const [rows] = await db.query(query, [limit]);
    return rows;
  }
};

export default ArticleModel;
