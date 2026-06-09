const { body, query, param, validationResult } = require('express-validator');
const { error: sendError } = require('../utils/response');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 422, errors.array());
  }
  next();
};

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const jobRules = [
  body('title').trim().notEmpty().withMessage('Job title is required')
    .isLength({ max: 200 }).withMessage('Title too long'),
  body('company_name').trim().notEmpty().withMessage('Company name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('job_type')
    .isIn(['full-time', 'part-time', 'contract', 'remote', 'internship'])
    .withMessage('Invalid job type'),
  body('experience_level')
    .isIn(['fresher', 'junior', 'mid', 'senior', 'lead'])
    .withMessage('Invalid experience level'),
  body('experience_years_min')
    .optional()
    .isInt({ min: 0 }).withMessage('Must be a non-negative integer'),
  body('experience_years_max')
    .optional()
    .isInt({ min: 0 }).withMessage('Must be a non-negative integer'),
  body('salary_min')
    .optional({ nullable: true })
    .isInt({ min: 0 }).withMessage('Must be a positive number'),
  body('salary_max')
    .optional({ nullable: true })
    .isInt({ min: 0 }).withMessage('Must be a positive number'),
  body('openings')
    .optional()
    .isInt({ min: 1 }).withMessage('Openings must be at least 1'),
  body('status')
    .optional()
    .isIn(['active', 'draft', 'closed', 'expired'])
    .withMessage('Invalid status'),
  body('application_deadline')
    .optional({ nullable: true })
    .isISO8601().withMessage('Invalid date format'),
  body('skills')
    .optional()
    .isArray().withMessage('Skills must be an array'),
];

const paginationRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
];

module.exports = {
  validate,
  loginRules,
  jobRules,
  paginationRules,
};
