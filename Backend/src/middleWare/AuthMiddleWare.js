require("dotenv").config();
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // Essayer d'obtenir le token depuis les cookies OU depuis le header Authorization
  let token = req.cookies && req.cookies["token"];

  // Si pas de token dans les cookies, chercher dans le header Authorization
  if (!token && req.headers.authorization) {
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7); // Enlever "Bearer " du début
    }
  }

  //verifier si le token est present
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Non autorisé, connectez-vous" });
  }

  //verifier le token
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err)
      return res
        .status(403)
        .json({ success: false, message: "token invalide" }); // erreur de verification

    req.user = decoded;
    next();
  });
};

module.exports = authMiddleware;
