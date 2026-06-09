const { verifyAccessToken } = require('../utils/jwt');
const { error } = require('../utils/response');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'Access token required', 401);
  }

  const token = authHeader.slice(7);

  try {
    const decoded = verifyAccessToken(token);
    req.admin = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Access token expired', 401);
    }
    return error(res, 'Invalid access token', 401);
  }
};

const requireSuperAdmin = (req, res, next) => {
  if (req.admin?.role !== 'super_admin') {
    return error(res, 'Insufficient permissions', 403);
  }
  next();
};

module.exports = { authenticate, requireSuperAdmin };
