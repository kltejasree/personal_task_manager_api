import User from './userModel.js';
import Task from './taskModel.js';

const user = User.hasMany(Task, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
})
const task = Task.belongsTo(User, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
})

export {user, task};