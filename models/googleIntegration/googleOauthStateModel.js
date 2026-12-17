import {DataTypes} from 'sequelize';
import sequelize from '../../connections/database.js';

const GoogleOAuthState = sequelize.define('GoogleOAuthState', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  state: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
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

  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },

}, {
  tableName: 'google_oauth_states',
  timestamps: true,
});

export {GoogleOAuthState};
