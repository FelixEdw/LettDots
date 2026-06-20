import db from './db.js';

export const LikeModel = {
  checkLikeExists: async (articleId, userId) => {
    const [rows] = await db.execute(
      'SELECT 1 FROM likes WHERE article_id = ? AND user_id = ?',
      [articleId, userId]
    );
    return rows.length > 0;
  },

  like: async (articleId, userId) => {
    await db.execute(
      'INSERT INTO likes (article_id, user_id) VALUES (?, ?)',
      [articleId, userId]
    );
    return true;
  },

  unlike: async (articleId, userId) => {
    await db.execute(
      'DELETE FROM likes WHERE article_id = ? AND user_id = ?',
      [articleId, userId]
    );
    return true;
  }
};

export default LikeModel;
