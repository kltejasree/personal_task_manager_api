import sequelize from '../connections/database.js';
import {DataTypes} from 'sequelize';
const TaskAttachment = sequelize.define('TaskAttachment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },

  taskId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'tasks',
      key: 'id',
    },
  },

  uploadedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },

  originalName: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  storageKey: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },

  mimeType: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
},
{
  tableName: 'task_attachments',
},

);

export {TaskAttachment};
