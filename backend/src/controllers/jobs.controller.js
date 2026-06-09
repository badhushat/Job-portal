const { query } = require('../config/db');
const { success, created, error, paginated } = require('../utils/response');

const getJobs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      experience_level,
      job_type,
      status,
      sort = 'created_at',
      order = 'desc',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const allowedSort = ['created_at', 'title', 'company_name', 'updated_at'];
    const allowedOrder = ['asc', 'desc'];
    const sortCol = allowedSort.includes(sort) ? sort : 'created_at';
    const sortOrder = allowedOrder.includes(order.toLowerCase()) ? order : 'desc';

    const conditions = [];
    const params = [];
    let paramIdx = 1;

    if (search) {
      conditions.push(
        `(j.title ILIKE $${paramIdx} OR j.company_name ILIKE $${paramIdx} OR j.location ILIKE $${paramIdx})`
      );
      params.push(`%${search}%`);
      paramIdx++;
    }

    if (category) {
      conditions.push(`c.slug = $${paramIdx}`);
      params.push(category);
      paramIdx++;
    }

    if (experience_level) {
      conditions.push(`j.experience_level = $${paramIdx}`);
      params.push(experience_level);
      paramIdx++;
    }

    if (job_type) {
      conditions.push(`j.job_type = $${paramIdx}`);
      params.push(job_type);
      paramIdx++;
    }

    if (status) {
      conditions.push(`j.status = $${paramIdx}`);
      params.push(status);
      paramIdx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `
      SELECT COUNT(*) FROM jobs j
      LEFT JOIN categories c ON c.id = j.category_id
      ${whereClause}
    `;

    const dataQuery = `
      SELECT
        j.id, j.title, j.company_name, j.company_logo,
        j.location, j.job_type, j.experience_level,
        j.experience_years_min, j.experience_years_max,
        j.salary_min, j.salary_max, j.salary_currency,
        j.skills, j.openings, j.status, j.application_deadline,
        j.created_at, j.updated_at,
        c.id as category_id, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as application_count
      FROM jobs j
      LEFT JOIN categories c ON c.id = j.category_id
      ${whereClause}
      ORDER BY j.${sortCol} ${sortOrder}
      LIMIT $${paramIdx} OFFSET $${paramIdx + 1}
    `;

    params.push(parseInt(limit), offset);

    const [countResult, dataResult] = await Promise.all([
      query(countQuery, params.slice(0, -2)),
      query(dataQuery, params),
    ]);

    const total = parseInt(countResult.rows[0].count);

    return paginated(res, dataResult.rows, {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    console.error('GetJobs error:', err);
    return error(res, 'Failed to fetch jobs');
  }
};

const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await query(
      `SELECT
        j.*,
        c.id as category_id, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        a.name as posted_by_name, a.email as posted_by_email,
        (SELECT COUNT(*) FROM applications ap WHERE ap.job_id = j.id) as application_count
       FROM jobs j
       LEFT JOIN categories c ON c.id = j.category_id
       LEFT JOIN admins a ON a.id = j.posted_by
       WHERE j.id = $1`,
      [id]
    );

    if (!rows[0]) {
      return error(res, 'Job not found', 404);
    }

    return success(res, rows[0]);
  } catch (err) {
    console.error('GetJobById error:', err);
    return error(res, 'Failed to fetch job');
  }
};

const createJob = async (req, res) => {
  try {
    const {
      title, company_name, company_logo, category_id, description,
      requirements, location, job_type, experience_level,
      experience_years_min, experience_years_max,
      salary_min, salary_max, salary_currency,
      skills, openings, status, application_deadline,
    } = req.body;

    const { rows } = await query(
      `INSERT INTO jobs (
        title, company_name, company_logo, category_id, description,
        requirements, location, job_type, experience_level,
        experience_years_min, experience_years_max,
        salary_min, salary_max, salary_currency,
        skills, openings, status, application_deadline, posted_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
      RETURNING *`,
      [
        title, company_name, company_logo || null, category_id || null,
        description, requirements || null, location, job_type, experience_level,
        experience_years_min || 0, experience_years_max || null,
        salary_min || null, salary_max || null, salary_currency || 'INR',
        skills || [], openings || 1, status || 'draft',
        application_deadline || null, req.admin.id,
      ]
    );

    return created(res, rows[0], 'Job created successfully');
  } catch (err) {
    console.error('CreateJob error:', err);
    return error(res, 'Failed to create job');
  }
};

const updateJob = async (req, res) => {
  try {
    const { id } = req.params;

    const { rows: existing } = await query('SELECT id FROM jobs WHERE id = $1', [id]);
    if (!existing[0]) {
      return error(res, 'Job not found', 404);
    }

    const {
      title, company_name, company_logo, category_id, description,
      requirements, location, job_type, experience_level,
      experience_years_min, experience_years_max,
      salary_min, salary_max, salary_currency,
      skills, openings, status, application_deadline,
    } = req.body;

    const { rows } = await query(
      `UPDATE jobs SET
        title = COALESCE($1, title),
        company_name = COALESCE($2, company_name),
        company_logo = $3,
        category_id = $4,
        description = COALESCE($5, description),
        requirements = $6,
        location = COALESCE($7, location),
        job_type = COALESCE($8, job_type),
        experience_level = COALESCE($9, experience_level),
        experience_years_min = COALESCE($10, experience_years_min),
        experience_years_max = $11,
        salary_min = $12,
        salary_max = $13,
        salary_currency = COALESCE($14, salary_currency),
        skills = COALESCE($15, skills),
        openings = COALESCE($16, openings),
        status = COALESCE($17, status),
        application_deadline = $18
       WHERE id = $19
       RETURNING *`,
      [
        title, company_name, company_logo ?? null, category_id ?? null,
        description, requirements ?? null, location, job_type, experience_level,
        experience_years_min, experience_years_max ?? null,
        salary_min ?? null, salary_max ?? null, salary_currency,
        skills, openings, status, application_deadline ?? null, id,
      ]
    );

    return success(res, rows[0], 'Job updated successfully');
  } catch (err) {
    console.error('UpdateJob error:', err);
    return error(res, 'Failed to update job');
  }
};

const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    const { rowCount } = await query('DELETE FROM jobs WHERE id = $1', [id]);

    if (rowCount === 0) {
      return error(res, 'Job not found', 404);
    }

    return success(res, null, 'Job deleted successfully');
  } catch (err) {
    console.error('DeleteJob error:', err);
    return error(res, 'Failed to delete job');
  }
};

const getJobStats = async (req, res) => {
  try {
    const [totalJobs, activeJobs, totalApplications, recentJobs] = await Promise.all([
      query('SELECT COUNT(*) FROM jobs'),
      query("SELECT COUNT(*) FROM jobs WHERE status = 'active'"),
      query('SELECT COUNT(*) FROM applications'),
      query(`
        SELECT j.title, j.company_name, j.status, j.created_at,
               COUNT(a.id) as applications
        FROM jobs j
        LEFT JOIN applications a ON a.job_id = j.id
        GROUP BY j.id
        ORDER BY j.created_at DESC
        LIMIT 5
      `),
    ]);

    const categoryStats = await query(`
      SELECT c.name, c.icon, COUNT(j.id) as job_count
      FROM categories c
      LEFT JOIN jobs j ON j.category_id = c.id AND j.status = 'active'
      GROUP BY c.id
      ORDER BY job_count DESC
      LIMIT 6
    `);

    return success(res, {
      totalJobs: parseInt(totalJobs.rows[0].count),
      activeJobs: parseInt(activeJobs.rows[0].count),
      totalApplications: parseInt(totalApplications.rows[0].count),
      recentJobs: recentJobs.rows,
      categoryStats: categoryStats.rows,
    });
  } catch (err) {
    console.error('GetJobStats error:', err);
    return error(res, 'Failed to fetch stats');
  }
};

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob, getJobStats };
