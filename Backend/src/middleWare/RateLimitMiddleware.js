const rateLimit = require("express-rate-limit");

// Rate limiter de connexion
const connectionLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5, // 5 tentatives max par IP
  message: {
    success: false,
    message: "Trop de tentatives de connexion. Réessayez dans 5 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter global pour toutes les API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000  requêtes max par IP
  message: {
    success: false,
    message: "Trop de requêtes. Réessayez plus tard.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  connectionLimiter,
  apiLimiter,
};
