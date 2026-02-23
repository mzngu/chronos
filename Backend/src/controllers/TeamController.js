const Teams = require("../models/Teams");
const Users = require("../models/Users");
const Clocks = require("../models/Clocks");
const { QueryTypes } = require("sequelize");
const sequelize = require("../config/database");

// GET /api/teams
exports.getAllTeams = async (req, res) => {
  try {
    const teams = await Teams.findAll({
      include: [
        {
          model: Users,
          as: "manager",
          attributes: ["id", "first_name", "last_name", "email"],
        },
      ],
    });

    // Get today's date
    const today = new Date().toISOString().split("T")[0];

    // Transform teams to include manager_name and clocked-in user count
    const teamsWithData = await Promise.all(
      teams.map(async (team) => {
        // Count users clocked in today (clock_in set, clock_out null, today's date)
        const clockedInCount = await Users.count({
          where: { team_id: team.id },
          include: [
            {
              model: Clocks,
              required: true,
              attributes: [],
              where: {
                date: today,
                clock_in: { [sequelize.Sequelize.Op.not]: null },
                clock_out: null,
              },
            },
          ],
        });

        // Count total users in team
        const totalUsersCount = await Users.count({
          where: { team_id: team.id },
        });

        return {
          ...team.toJSON(),
          manager_name: team.manager
            ? `${team.manager.first_name} ${team.manager.last_name}`
            : null,
          manager_email: team.manager ? team.manager.email : null,
          clocked_in_count: clockedInCount,
          total_users_count: totalUsersCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: teamsWithData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des équipes",
      error: error.message,
    });
  }
};

// GET /api/teams/:id
exports.getTeamsById = async (req, res) => {
  try {
    const team = await Teams.findByPk(req.params.id, {
      include: [
        {
          model: Users,
          as: "manager",
          attributes: ["id", "first_name", "last_name", "email"],
        },
      ],
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "équipe non trouvé",
      });
    }

    // Add manager_name for convenience
    const teamData = team.toJSON();
    teamData.manager_name = team.manager
      ? `${team.manager.first_name} ${team.manager.last_name}`
      : null;
    teamData.manager_email = team.manager ? team.manager.email : null;

    res.status(200).json({
      success: true,
      data: teamData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'équipe",
      error: error.message,
    });
  }
};

exports.getTeamNameByIdUser = async (req, res) => {
  try {
    const user = await Users.findByPk(req.params.id);
    if (user && (user.team_id === null || user.team_id === undefined)) {
      return res.status(200).json({
        success: true,
        message: "pas de team_id",
        data: null,
      });
    }

    const team = await Teams.findOne({
      where: { id: user.team_id },
    });

    res.status(200).json({
      success: true,
      data: team.name,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'équipe",
      error: error.message,
    });
  }
};

// GET /api/teams/usersinteam/:id
exports.getUsersinteam = async (req, res) => {
  try {
    const team = await Teams.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "équipe non trouvé",
      });
    }

    const users = await Users.findAll({
      where: {
        team_id: req.params.id,
      },
    });

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'équipe",
      error: error.message,
    });
  }
};

// POST /api/teams
exports.createTeam = async (req, res) => {
  try {
    const { name, manager_id, description } = req.body;

    // Validation basique
    if (!name || !manager_id) {
      return res.status(400).json({
        success: false,
        message: "Tous les champs sont requis",
      });
    }

    const existingTeam = await Teams.findOne({ where: { name } });
    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: "Ce nom d'équipe est déjà utilisé",
      });
    }

    const newTeam = await Teams.create({
      name,
      manager_id,
      description,
    });

    res.status(201).json({
      success: true,
      message: "équipe créé avec succès",
      data: newTeam,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création de l'équipe",
      error: error.message,
    });
  }
};

// PUT /api/teams/:id
exports.updateTeam = async (req, res) => {
  try {
    const { name, manager_id, description } = req.body;
    const team = await Teams.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier si le nouveau nom est déjà utilisé par une autre équipe
    if (name && name !== team.name) {
      const existingTeam = await Teams.findOne({ where: { name } });
      if (existingTeam) {
        return res.status(400).json({
          success: false,
          message: "Ce nom d'équipe est déjà utilisé",
        });
      }
    }

    await team.update({
      name: name || team.name,
      manager_id: manager_id || team.manager_id,
      description: description || team.description,
    });

    res.status(200).json({
      success: true,
      message: "Equipe mise à jour avec succès",
      data: team,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la mise à jour de l'équipe",
      error: error.message,
    });
  }
};

// PUT /api/teams/:id
exports.createTeamWithUsers = async (req, res) => {
  try {
    const { name, manager_id, description, userIds } = req.body;
    const team = await Teams.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Vérifier si le nouveau nom est déjà utilisé par une autre équipe
    if (name && name !== team.name) {
      const existingTeam = await Teams.findOne({ where: { name } });
      if (existingTeam) {
        return res.status(400).json({
          success: false,
          message: "Ce nom d'équipe est déjà utilisé",
        });
      }
    }

    await team.update({
      name: name || team.name,
      manager_id: manager_id || team.manager_id,
      description: description || team.description,
    });

    if (Array.isArray(userIds) && userIds.length > 0) {
      const users = await Users.findAll({ where: { id: userIds } });

      if (users.length !== userIds.length) {
        return res.status(400).json({
          success: false,
          message: "Un ou plusieurs utilisateurs n'existent pas",
        });
      }

      await Users.update(
        { team_id: req.params.id },
        { where: { id: userIds } }
      );
    }

    res.status(200).json({
      success: true,
      message: "équipe mise à jour avec succès",
      data: team,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la mise à jour de l'équipe",
      error: error.message,
    });
  }
};

// DELETE /api/teams/:id
exports.deleteTeam = async (req, res) => {
  try {
    const team = await Teams.findByPk(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "équipe non trouvée",
      });
    }

    await team.destroy();

    res.status(200).json({
      success: true,
      message: "équipe supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'équipe",
      error: error.message,
    });
  }
};

exports.teamActiveStatus = async (req, res) => {
  try {
    const teamId = req.params.id;
    const result = await sequelize.query(
      "SELECT * FROM Team_Active_Status(:teamId::integer)",
      {
        replacements: { teamId },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    res.status(200).json({
      success: true,
      message: "Is active réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération de la team actif",
      error: error.message,
    });
  }
};

exports.getTeamUserCount = async (req, res) => {
  try {
    const teamId = req.params.id;
    const result = await sequelize.query(
      "SELECT * FROM Get_Team_User_Count(:teamId::integer)",
      {
        replacements: { teamId },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    res.status(200).json({
      success: true,
      message: "Team count réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération de la team count",
      error: error.message,
    });
  }
};

exports.getTeamKPI = async (req, res) => {
  const { teamId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    const result = await sequelize.query(
      "SELECT * FROM Get_Team_KPI(:teamId::integer, :startDate::date, :endDate::date)",
      {
        replacements: { teamId, startDate, endDate },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    res.status(200).json({
      success: true,
      message: "Kpi team réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération des Kpi team",
      error: error.message,
    });
  }
};

exports.getGlobalKPI = async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    const result = await sequelize.query(
      "SELECT * FROM Get_Global_KPI(:startDate::date, :endDate::date)",
      {
        replacements: { startDate, endDate },
        type: QueryTypes.SELECT,
        loggin: console.log,
      }
    );

    res.status(200).json({
      succes: true,
      message: "Kpi globaux réussi",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors la récupération des Kpi globaux",
      error: error.message,
    });
  }
};
