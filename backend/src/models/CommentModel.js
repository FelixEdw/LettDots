import db from './db.js';

export const CommentModel = {
  create: async ({ articleId, userId, content }) => {
    const query = 'INSERT INTO comments (article_id, user_id, content) VALUES (?, ?, ?)';
    const [result] = await db.execute(query, [articleId, userId, content]);
    return { id: result.insertId, articleId, userId, content };
  },

  findByArticleId: async (articleId) => {
    const query = `
      SELECT 
        c.id, c.content, c.created_at, c.user_id,
        u.full_name AS commenter_name, u.domicile AS commenter_domicile
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.article_id = ?
      ORDER BY c.created_at ASC
    `;
    const [rows] = await db.execute(query, [articleId]);
    return rows;
  }
};

export default CommentModel;
