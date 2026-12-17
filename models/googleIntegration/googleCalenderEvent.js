import {DataTypes} from 'sequelize';
import sequelize from '../../connections/database.js';

const GoogleCalendarEvent = sequelize.define('GoogleCalendarEvent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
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

  taskId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'tasks',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },

  googleEventId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },

}, {
  tableName: 'google_calendar_event',
  timestamps: true,
});

export {GoogleCalendarEvent};
