import {DataTypes} from 'sequelize';
import sequelize from '../connections/database.js';

const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    allowNull: false,
  },

  dueDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },

  status: {
    type: DataTypes.ENUM('pending', 'completed'),
    allowNull: false,
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },

  reminderMinutes: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  reminderSent: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },

}, {
  tableName: 'tasks',
  paranoid: true,
  timestamps: true,
});

export default Task;
