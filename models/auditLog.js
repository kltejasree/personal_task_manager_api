import sequelize from '../connections/database.js';
import {DataTypes} from 'sequelize';
const AuditLog = sequelize.define('AuditLog', {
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
    onDelete: 'RESTRICT',
  },

  taskId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'tasks',
      key: 'id',
    },
    onDelete: 'SET NULL',
  },

  action: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  details: {
    type: DataTypes.JSON,
    allowNull: true,
  },

},
{
  tableName: 'audit_logs',
  timestamps: true,
},

);

export default AuditLog;
