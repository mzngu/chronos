require("dotenv").config();
const Users = require("../models/Users");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { QueryTypes } = require("sequelize");
const sequelize = require("../config/database");

// GET /api/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await Users.findAll({});
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des utilisateurs",
      error: error.message,
    });
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await Users.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'utilisateur",
      error: error.message,
    });
  }
};

// POST /api/users
exports.createUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      expected_clock_in,
      expected_clock_out,
      role,
    } = req.body;

    // Validation basique
    if (
      !first_name ||
      !last_name ||
      !email ||
      !password ||
      !expected_clock_in ||
      !expected_clock_out ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message: "Tous les champs sont requis",
      });
    }

    const existingUser = await Users.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Cet email est déjà utilisé",
      });
    }

    if (!["admin", "manager", "employee"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Le rôle doit être 'admin', 'manager' ou 'employee'",
      });
    }

    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    const newUser = await Users.create({
      first_name,
      last_name,
      email,
      role,
      password_hash,
      expected_clock_in,
      expected_clock_out,
      role,
    });

    res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès",
      data: newUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création de l'utilisateur",
      error: error.message,
    });
  }
};

// PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone_number,
      password,
      role,
      expected_clock_in,
      expected_clock_out,
      team_id,
    } = req.body;
    const user = await Users.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier si le nouvel email est déjà utilisé par un autre utilisateur
    if (email && email !== user.email) {
      const existingUser = await Users.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Cet email est déjà utilisé",
        });
      }
    }

    const getTeamIdvalue = () => {
      if (["-1", -1].includes(team_id)) return null; // -1 => remove team
      if (!isNaN(parseInt(team_id))) return parseInt(team_id);
      return user.team_id; // fallback to existing
    };

    const team_id_value = getTeamIdvalue();

    // Hash new password if provided, otherwise keep existing hash
    let newPasswordHash = user.password_hash;
    if (password && password.trim().length > 0) {
      const saltRounds = 10;
      newPasswordHash = await bcrypt.hash(password, saltRounds);
    }

    await user.update({
      first_name: first_name || user.first_name,
      last_name: last_name || user.last_name,
      email: email || user.email,
      phone_number: phone_number || user.phone_number,
      password_hash: newPasswordHash,
      role: role || user.role,
      expected_clock_in: expected_clock_in || user.expected_clock_in,
      expected_clock_out: expected_clock_out || user.expected_clock_out,
      team_id: team_id_value,
    });

    res.status(200).json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la mise à jour de l'utilisateur",
      error: error.message,
    });
  }
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await Users.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    await user.destroy();

    res.status(200).json({
      success: true,
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'utilisateur",
      error: error.message,
    });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token", { httpOnly: true });
  res.status(200).json({ success: true, message: "Déconnecté avec succès" });
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email et mot de passe requis",
      });
    }

    const user = await Users.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Mot de passe incorrect",
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || "" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.cookie("token", token, { httpOnly: true });

    res.status(200).json({
      success: true,
      message: "Connexion réussie",
      data: {
        user: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la connexion",
      error: error.message,
    });
  }
};

exports.getUserKPI = async (req, res) => {
  const { userId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    const result = await sequelize.query(
      "SELECT * FROM Get_User_KPI(:userId::integer, :startDate::date, :endDate::date)",
      {
        replacements: { userId, startDate, endDate },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );
    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé ou pas de KPI disponible",
      });
    }

    res.status(200).json({
      success: true,
      message: "Kpi user réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération des Kpi user",
      error: error.message,
    });
  }
};

exports.getUnapprovedManagers = async (req, res) => {
  try {
    const result = await sequelize.query(
      "SELECT * FROM Get_Unapproved_Managers()",
      {
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    res.status(200).json({
      success: true,
      message: "Managers approuvés réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération des managers non approuvés",
      error: error.message,
    });
  }
};

exports.userIsActive = async (req, res) => {
  try {
    const { id: userId } = req.params;
    const result = await sequelize.query(
      "SELECT * FROM User_Is_Active(:userId::integer)",
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    // Si la requête ne retourne rien, l'utilisateur n'existe pas
    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      message: "Is active réussi",
      data: result[0].user_is_active,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération de user actif",
      error: error.message,
    });
  }
};

exports.getAllUsersFromTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const result = await sequelize.query(
      "SELECT * FROM Get_All_Users_From_Team(:teamId::integer)",
      {
        replacements: { teamId },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    res.status(200).json({
      success: true,
      message: "All users from team réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération all users from team",
      error: error.message,
    });
  }
};
