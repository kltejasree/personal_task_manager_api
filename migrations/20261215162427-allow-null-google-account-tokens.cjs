'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('google_accounts', 'accessToken', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.changeColumn('google_accounts', 'refreshToken', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.changeColumn('google_accounts', 'tokenExpiryDate', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Do not restore NOT NULL unless all existing rows
    // have non-null values.
  },
};
