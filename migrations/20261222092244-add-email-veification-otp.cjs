'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'emailVerificationOtpHash', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'emailVerificationOtpExpiresAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'emailVerificationOtpHash');
    await queryInterface.removeColumn('users', 'emailVerificationOtpExpiresAt');
  
  }
};
