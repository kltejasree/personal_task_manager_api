import User from './userModel.js';
import Task from './taskModel.js';
import TaskCollaborator from './taskCollaboratorModel.js';

User.hasMany(Task, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});
Task.belongsTo(User, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

Task.hasMany(TaskCollaborator, {
  foreignKey: 'taskId',
  onDelete: 'CASCADE',
});

TaskCollaborator.belongsTo(Task, {
  foreignKey: 'taskId',
  onDelete: 'CASCADE',
});

User.hasMany(TaskCollaborator, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

export {User, Task, TaskCollaborator};
