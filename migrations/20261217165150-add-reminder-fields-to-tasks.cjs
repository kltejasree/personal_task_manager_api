'use strict';

const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.addColumn('tasks', 'reminderMinutes', {
      type: DataTypes.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('tasks', 'reminderSent', {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('tasks', 'reminderMinutes');
    await queryInterface.removeColumn('tasks', 'reminderSent');
  },
};