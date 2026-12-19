'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Task = sequelize.define('Task', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(120),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: ''
    },
    completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    categoria: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    prioridad: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    recomendacion: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'tasks',
    timestamps: false
});

module.exports = Task;