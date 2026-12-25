import User from './userModel.js';
import Task from './taskModel.js';
import TaskCollaborator from './taskCollaboratorModel.js';
import {GoogleOAuthState} from './googleIntegration/googleOauthStateModel.js';
import {GoogleAccount} from './googleIntegration/googleAccountModel.js';
import {GoogleCalendarEvent} from './googleIntegration/googleCalenderEvent.js';
import {TaskAttachment} from './taskAttachmentModel.js';
import AuditLog from './auditLog.js';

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

User.hasMany(GoogleOAuthState, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

GoogleOAuthState.belongsTo(User, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

User.hasOne(GoogleAccount, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

GoogleAccount.belongsTo(User, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

User.hasMany(GoogleCalendarEvent, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

Task.hasOne(GoogleCalendarEvent, {
  foreignKey: 'taskId',
  onDelete: 'CASCADE',

});

GoogleCalendarEvent.belongsTo(User, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

GoogleCalendarEvent.belongsTo(Task, {
  foreignKey: 'taskId',
  onDelete: 'CASCADE',
});

Task.hasMany(TaskAttachment, {
  foreignKey: 'taskId',
  onDelete: 'CASCADE',
});

TaskAttachment.belongsTo(Task, {
  foreignKey: 'taskId',
  onDelete: 'CASCADE',
});

User.hasMany(TaskAttachment, {
  foreignKey: 'uploadedBy',
  as: 'uploadedAttachments',
});

TaskAttachment.belongsTo(User, {
  foreignKey: 'uploadedBy',
  as: 'uploader',
});

Task.hasMany(AuditLog, {
  foreignKey: 'taskId',
});

AuditLog.belongsTo(Task, {
  foreignKey: 'taskId',
});

User.hasMany(AuditLog, {
  foreignKey: 'userId',
});

AuditLog.belongsTo(User, {
  foreignKey: 'userId',
});


export {User, Task, TaskCollaborator, GoogleOAuthState,
  GoogleAccount, GoogleCalendarEvent, AuditLog};
