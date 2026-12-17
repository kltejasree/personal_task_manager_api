import {DataTypes} from 'sequelize';
import sequelize from '../../connections/database.js';

const GoogleAccount = sequelize.define('GoogleAccount', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },

  accessToken: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  refreshToken: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  tokenExpiryDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },

  isConnected: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },

}, {
  tableName: 'google_accounts',
  timestamps: true,
});

export {GoogleAccount};
