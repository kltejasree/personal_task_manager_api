import sequelize from '../connections/database.js';
import {DataTypes} from 'sequelize';

const TaskCollaborator = sequelize.define('TaskCollaborator', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  taskId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'tasks',
      key: 'id',
    },
    onDelete: 'CASCADE',
    unique: 'unique_task_collaborator',

  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',

    },
    onDelete: 'CASCADE',
    unique: 'unique_task_collaborator',
  },

  role: {
    type: DataTypes.ENUM('editor', 'viewer'),
    allowNull: false,
  },
},
{
  tableName: 'task_collaborators',
},

);

export default TaskCollaborator;
