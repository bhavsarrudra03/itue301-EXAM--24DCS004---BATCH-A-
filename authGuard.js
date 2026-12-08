const jwt = require('jsonwebtoken');

// Verifies the Bearer token and attaches req.user = { id, role }
const authGuard = (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Missing or malformed Authorization header' });
    }
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expired, please login again' : 'Invalid token';
    return res.status(401).json({ success: false, message: msg });
  }
};

module.exports = authGuard;
