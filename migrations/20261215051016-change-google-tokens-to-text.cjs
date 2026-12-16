'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('google_accounts', 'accessToken', {
      type: Sequelize.TEXT,
      allowNull: false,
    });

    await queryInterface.changeColumn('google_accounts', 'refreshToken', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },


  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('google_accounts', 'accessToken', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.changeColumn('google_accounts', 'refreshToken', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    
  }
};
