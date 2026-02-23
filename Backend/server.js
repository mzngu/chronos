require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const { apiLimiter } = require("./src/middleWare/RateLimitMiddleware");

// ✅ Import Swagger
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const app = express();
const PORT = process.env.PORT_BACKEND;

// Middleware de sécurité
app.use(helmet());

// CORS - autorise les requêtes cross-origin
// Configure allowed origins from environment variables
const allowedOrigins = [, process.env.NGINX_URL, process.env.IP_AWS].filter(
  Boolean
);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow non-browser requests like curl or server-to-server
      if (!origin) return callback(null, true);

      if (allowedOrigins.length === 0) return callback(null, true);

      if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);

      return callback(new Error("CORS policy: origin not allowed"), false);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    optionsSuccessStatus: 200,
  })
);

// Gère les requêtes OPTIONS pour le CORS
app.use((req, res, next) => {
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// Parser pour JSON avec limite de taille
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Rate limiting global sur toutes les routes API
app.use("/api", apiLimiter);

// ✅ Configuration Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Documentation",
      version: "1.0.0",
      description: "Documentation autogénérée de l'API Express",
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
      },
    ],
  },

  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Route de documentation Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes de base
app.get("/", (req, res) => {
  res.json({
    message: "Bienvenue sur mon API",
    version: "1.0.0",
    status: "running",
  });
});

// Import des routes
const userRoutes = require("./src/routes/UserRoutes");
const teamRoutes = require("./src/routes/TeamsRoutes");
const clocksRoutes = require("./src/routes/ClocksRoutes");
app.use("/api", userRoutes);
app.use("/api", teamRoutes);
app.use("/api", clocksRoutes);

const sequelize = require("./src/config/database");

// Skip DB init in tests/CI or when explicitly disabled
const shouldInitDb =
  process.env.NODE_ENV !== "test" && process.env.SKIP_DB !== "true";

if (shouldInitDb) {
  sequelize
    .authenticate()
    .then(() => console.log("✅ Connexion à PostgreSQL réussie"))
    .catch((err) => console.error("❌ Erreur de connexion:", err));

  sequelize
    .sync({ force: false })
    .then(() => console.log("Base de données synchronisée"));
} else if (process.env.DEBUG || process.env.VERBOSE) {
  console.log("⏭️  Skip DB initialization (test mode)");
}

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    error: "Route non trouvée",
    path: req.path,
  });
});

// Middleware de gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Erreur serveur",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// Démarrage du serveur
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📚 Docs Swagger dispo sur http://localhost:${PORT}/api-docs`);
  });
}

module.exports = app;
