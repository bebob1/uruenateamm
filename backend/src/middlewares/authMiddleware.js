const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Token requerido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta');
    req.user = decoded;         // contiene { id, name, email, login, tipe }
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Token inválido' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.tipe !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Solo administradores.'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin
};
