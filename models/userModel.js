import {DataTypes} from 'sequelize';
import sequelize from '../connections/database.js';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  username: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },

  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },

  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  role: {
    type: DataTypes.ENUM('user', 'admin'),
    allowNull: false,
    defaultValue: 'user',
  },

  createdAt: {
    type: DataTypes.DATE,
  },

  updatedAt: {
    type: DataTypes.DATE,
  },

  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },

  emailVerificationOtpHash: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  emailVerificationOtpExpiresAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },

}, {
  tableName: 'users',
});

export default User;
