'use strict';

const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {

    await queryInterface.createTable('tasks', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },

      title: {
        type: DataTypes.STRING,
        allowNull: false
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },

      priority: {
          type: DataTypes.ENUM('low', 'medium', 'high'),
          allowNull: false,
      },

      dueDate: {
          type: DataTypes.DATE,
          allowNull: false
      },

      status: {
          type: DataTypes.ENUM('pending', 'completed'),
          allowNull: false

      },

      userId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
              model: 'users',
              key: 'id',
              
          },
          onDelete: 'CASCADE'
      },

      createdAt: {
        type: DataTypes.DATE,
        allowNull: false
      },

      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false

      }



    })

  },

  async down (queryInterface, Sequelize) {
   
     await queryInterface.dropTable('tasks');
    
  }
};
