//const allowedOrigin = 'https://uruenateam.com'; 
const { BASE_URL } = require('../config/config');
const allowedOrigin = `${BASE_URL}`; 

function verifyOrigin(req, res, next) {
  const origin = req.headers.origin || req.headers.referer;

  if (origin && origin.startsWith(allowedOrigin)) {
    return next();
  }

  return res.status(403).json({ error: 'Access denied: invalid origin' });
}

module.exports = verifyOrigin;
