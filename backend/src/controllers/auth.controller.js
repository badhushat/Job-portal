const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  hashToken,
} = require('../utils/jwt');
const { success, error, created } = require('../utils/response');

const REFRESH_EXPIRY_DAYS = 7;

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { rows } = await query(
      'SELECT * FROM admins WHERE email = $1 AND is_active = true',
      [email]
    );

    const admin = rows[0];

    if (!admin) {
      return error(res, 'Invalid credentials', 401);
    }

    const passwordMatch = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatch) {
      return error(res, 'Invalid credentials', 401);
    }

    const payload = { id: admin.id, email: admin.email, role: admin.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken();
    const tokenHash = hashToken(refreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_EXPIRY_DAYS);

    await query(
      `INSERT INTO refresh_tokens (admin_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [admin.id, tokenHash, expiresAt]
    );

    // Clean expired tokens for this user
    await query(
      'DELETE FROM refresh_tokens WHERE admin_id = $1 AND expires_at < NOW()',
      [admin.id]
    );

    return success(res, {
      accessToken,
      refreshToken,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return error(res, 'Login failed');
  }
};

const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return error(res, 'Refresh token required', 400);
    }

    const tokenHash = hashToken(refreshToken);

    const { rows } = await query(
      `SELECT rt.*, a.id as admin_id, a.email, a.role, a.name, a.is_active
       FROM refresh_tokens rt
       JOIN admins a ON a.id = rt.admin_id
       WHERE rt.token_hash = $1 AND rt.expires_at > NOW()`,
      [tokenHash]
    );

    if (!rows[0] || !rows[0].is_active) {
      return error(res, 'Invalid or expired refresh token', 401);
    }

    const tokenRow = rows[0];

    // Rotate: delete old, issue new
    await query('DELETE FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);

    const payload = {
      id: tokenRow.admin_id,
      email: tokenRow.email,
      role: tokenRow.role,
    };
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken();
    const newHash = hashToken(newRefreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_EXPIRY_DAYS);

    await query(
      'INSERT INTO refresh_tokens (admin_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [tokenRow.admin_id, newHash, expiresAt]
    );

    return success(res, {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    console.error('Refresh error:', err);
    return error(res, 'Token refresh failed');
  }
};

const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await query('DELETE FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
    }

    return success(res, null, 'Logged out successfully');
  } catch (err) {
    console.error('Logout error:', err);
    return error(res, 'Logout failed');
  }
};

const getMe = async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT id, name, email, role, created_at FROM admins WHERE id = $1',
      [req.admin.id]
    );

    if (!rows[0]) {
      return error(res, 'Admin not found', 404);
    }

    return success(res, rows[0]);
  } catch (err) {
    console.error('GetMe error:', err);
    return error(res, 'Failed to fetch profile');
  }
};

module.exports = { login, refresh, logout, getMe };
