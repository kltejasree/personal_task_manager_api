'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.renameTable(
      'taskCollaborators',
      'task_collaborators',
    );
  },

  async down(queryInterface) {
    await queryInterface.renameTable(
      'task_collaborators',
      'taskCollaborators',
    );
  },
};
