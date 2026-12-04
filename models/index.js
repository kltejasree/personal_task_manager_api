import User from './userModel.js';
import Task from './taskModel.js';

User.hasMany(Task, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
})
Task.belongsTo(User, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
})

export {User, Task};