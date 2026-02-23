const User = require("../models/Users");
const Clock = require("../models/Clocks");
const { QueryTypes } = require("sequelize");
const sequelize = require("../config/database");

const normalizeDate = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().split("T")[0];
};

// GET /api/clocks
exports.getAllClocks = async (req, res) => {
  try {
    const clocks = await Clock.findAll({
      include: [
        { model: User, attributes: ["id", "first_name", "last_name", "email"] },
      ],
    });
    res.status(200).json({ data: clocks, success: true });
  } catch (error) {
    console.error("❌ Erreur getAllClocks:", error);
    res
      .status(500)
      .json({ error: "Erreur serveur lors de la récupération des clocks" });
  }
};

// GET /api/get/clocks/:iduser
exports.getClockByDateAndUserId = async (req, res) => {
  try {
    const { idUser } = req.params;
    const normalizedDate = normalizeDate(req.query?.date || req.body?.date);

    if (!normalizedDate || !idUser) {
      return res.status(404).json({
        success: false,
        message: "Champs manquants",
      });
    }

    const clock = await Clock.findOne({
      where: { user_id: idUser, date: normalizedDate },
    });
    if (!clock) {
      return res.status(404).json({
        success: false,
        message: "Clock introuvable",
      });
    }
    res.status(200).json({
      success: true,
      message: "",
      data: clock,
    });
  } catch (error) {
    console.error("❌ Erreur getClockByDateAndUserId:", error);
    res
      .status(500)
      .json({ success: false, error: "Erreur serveur" });
  }


}

// GET /api/clocks/:id
exports.getClockById = async (req, res) => {
  try {
    const clock = await Clock.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ["first_name", "last_name", "email"] },
      ],
    });
    if (!clock) {
      return res.status(404).json({
        success: false,
        message: "Clock non trouvé",
      });
    }
    res.status(200).json({ data: clock, success: true });
  } catch (error) {
    console.error("❌ Erreur getClockById:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getClockInByIdUser = async (req, res) => {
  try {
    const { idUser } = req.params;
    const today = new Date().toISOString().split("T")[0];

    if (!idUser) {
      return res.status(400).json({ error: "idUser est requis" });
    }

    const clock = await Clock.findOne({
      where: { user_id: idUser, date: today },
      attributes: ["clock_in"],
    });

    res.status(200).json({ data: clock, success: true });
  } catch (error) {
    console.error("❌ Erreur getClockByIdUser:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getClockOutByIdUser = async (req, res) => {
  try {
    const { idUser } = req.params;
    const today = new Date().toISOString().split("T")[0];

    if (!idUser) {
      return res.status(400).json({ error: "idUser est requis" });
    }

    const clock = await Clock.findOne({
      where: { user_id: idUser, date: today },
      attributes: ["clock_out"],
    });

    res.status(200).json({ data: clock, success: true });
  } catch (error) {
    console.error("❌ Erreur getClockByIdUser:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// POST /api/clocks
exports.createClock = async (req, res) => {
  try {
    const { user_id, clock_in, clock_out, worked_hours, date } = req.body;

    if (!user_id || !clock_in)
      return res.status(400).json({ error: "user_id et clock_in sont requis" });

    const newClock = await Clock.create({
      user_id,
      clock_in,
      clock_out,
      worked_hours,
      date,
    });

    res.status(201).json({ data: newClock, success: true });
  } catch (error) {
    console.error("❌ Erreur createClock:", error);
    res
      .status(500)
      .json({ error: "Erreur serveur lors de la création du clock" });
  }
};

exports.createClockIn = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!userId) return res.status(400).json({ error: "userId est requis" });

    const result = await sequelize.query(
      "SELECT * FROM Create_Clock_In(:userId::integer)",
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    if (result && Array.isArray(result)) {
      if (result[0].create_clock_in === true) {
        res.status(201).json({
          success: true,
          message: "Create clock in réussi",
          data: result,
        });
      } else {
        res.status(404).json({
          success: false,
          message: "Create clock in impossible",
          data: null,
        });
      }
    }
  } catch (error) {
    console.error("❌ Erreur createClock:", error);
    res
      .status(500)
      .json({ error: "Erreur serveur lors de la création du clock" });
  }
};

exports.createClockOut = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!userId) return res.status(400).json({ error: "userId sont requis" });

    const result = await sequelize.query(
      "SELECT * FROM Add_Clock_Out(:userId::integer)",
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
        logging: console.log,
      }
    );

    if (result && Array.isArray(result)) {
      if (result[0].add_clock_out === true) {
        res.status(201).json({
          success: true,
          message: "Create clock out réussi",
          data: result,
        });
      } else {
        res.status(404).json({
          success: false,
          message: "Create clock out impossible",
          data: null,
        });
      }
    }
  } catch (error) {
    console.error("❌ Erreur createClock out:", error);
    res
      .status(500)
      .json({ error: "Erreur serveur lors de la création du clock out" });
  }
};

// PUT /api/clocks/:id
exports.updateClock = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, clock_in, clock_out, worked_hours } = req.body;
    const normalizedDate = normalizeDate(date);

    console.log('in with:', id, clock_in, clock_out, worked_hours, date)

    if (!normalizedDate || !id) {
      return res.status(404).json({
        success: false,
        message: "Champs manquants",
      });
    }

    const clock = await Clock.findByPk(id);
    if (!clock)
      return res.status(404).json({
        success: false,
        message: "Clock introuvable",
      });

    await clock.update({ clock_in, clock_out, worked_hours, date: normalizedDate });
    res.status(200).json({
      success: true,
      message: "Clock mis à jour avec succès",
      data: clock,
    });
  } catch (error) {
    console.error("❌ Erreur updateClock:", error);
    res
      .status(500)
      .json({ success: false, error: "Erreur serveur lors de la mise à jour" });
  }
};



// DELETE /api/clocks/:id
exports.deleteClock = async (req, res) => {
  try {
    const { id } = req.params;
    const clock = await Clock.findByPk(id);
    if (!clock)
      return res
        .status(404)
        .json({ success: false, message: "Clock introuvable" });

    await clock.destroy();
    res
      .status(200)
      .json({ success: true, message: "Clock supprimé avec succès" });
  } catch (error) {
    console.error("❌ Erreur deleteClock:", error);
    res
      .status(500)
      .json({ success: false, error: "Erreur serveur lors de la suppression" });
  }
};
