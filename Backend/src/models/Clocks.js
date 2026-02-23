const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('../models/Users');

const Clock = sequelize.define('Clock', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  clock_in: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  clock_out: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  worked_hours: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'clocks',
  timestamps: false,
});

Clock.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Clock, { foreignKey: 'user_id' });

module.exports = Clock;