'use strict';
const {DataTypes} = require('sequelize');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.createTable('google_calendar_event', {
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

        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: false,
        },

    })
  },

  async down (queryInterface) {
    await queryInterface.dropTable('google_calendar_event');

  }
};
