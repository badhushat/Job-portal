const express = require('express');
const router = express.Router();
const {
  getJobs, getJobById, createJob, updateJob, deleteJob, getJobStats,
} = require('../controllers/jobs.controller');
const { authenticate } = require('../middleware/auth');
const { jobRules, paginationRules, validate } = require('../middleware/validate');

// Stats - must be before /:id
router.get('/stats', authenticate, getJobStats);

// Public - job listing for user portal
router.get('/', paginationRules, validate, getJobs);
router.get('/:id', getJobById);

// Admin protected
router.post('/', authenticate, jobRules, validate, createJob);
router.put('/:id', authenticate, jobRules, validate, updateJob);
router.delete('/:id', authenticate, deleteJob);

module.exports = router;
