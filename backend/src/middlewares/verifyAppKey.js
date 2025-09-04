require('dotenv').config();

function verifyAppKey(req, res, next) {
  const key = req.headers['x-app-key'];

  if (key === process.env.APP_KEY) {
    return next();
  }

  return res.status(403).json({ error: 'Access denied: invalid app key' });
}

module.exports = verifyAppKey;
