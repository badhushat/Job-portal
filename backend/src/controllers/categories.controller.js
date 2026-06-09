const { query } = require('../config/db');
const { success, error } = require('../utils/response');

const getCategories = async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT c.*, COUNT(j.id) FILTER (WHERE j.status = 'active') as active_jobs
      FROM categories c
      LEFT JOIN jobs j ON j.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name
    `);

    return success(res, rows);
  } catch (err) {
    console.error('GetCategories error:', err);
    return error(res, 'Failed to fetch categories');
  }
};

module.exports = { getCategories };
