const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Users = require("./Users");

const Teams = sequelize.define(
  "Teams",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Le nom de l'équipe ne peut pas être vide",
        },
        len: {
          args: [2, 100],
          msg: "Le nom de l'équipe doit contenir entre 2 et 100 caractères",
        },
      },
    },
    description: {
      type: DataTypes.STRING(200),
      allowNull: true,
      validate: {
        len: {
          args: [0, 200],
          msg: "La description ne peut pas contenir plus de 200 caractères",
        },
      },
    },
    manager_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Léquipe doit être associé à un manager",
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "teams",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
  }
);

// Alias the association as 'manager' to make includes clearer
Teams.belongsTo(Users, { foreignKey: "manager_id", as: "manager" });
Users.hasMany(Teams, { foreignKey: "manager_id", as: "managedTeams" });

module.exports = Teams;
