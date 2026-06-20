import db from './db.js';

export const UserModel = {
  create: async ({ email, password, fullName, birthPlace, birthDate, domicile }) => {
    const query = `
      INSERT INTO users (email, password, full_name, birth_place, birth_date, domicile)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(query, [email, password, fullName, birthPlace, birthDate, domicile]);
    return {
      id: result.insertId,
      email,
      fullName,
      birthPlace,
      birthDate,
      domicile
    };
  },

  findByEmail: async (email) => {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  findById: async (id) => {
    const [rows] = await db.execute(
      'SELECT id, email, full_name, birth_place, birth_date, domicile, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }
};

export default UserModel;
