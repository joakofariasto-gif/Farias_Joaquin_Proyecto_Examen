'use strict';

const sequelize = require('../config/database');
const User = require('./User');
const Task = require('./Task');
const RevokedToken = require('./RevokedToken');

User.hasMany(Task, {
    foreignKey: 'user_id',
    as: 'tasks',
    onDelete: 'CASCADE'
});

Task.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

module.exports = {
    sequelize,
    User,
    Task,
    RevokedToken
};