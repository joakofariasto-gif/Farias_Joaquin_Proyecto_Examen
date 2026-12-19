'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RevokedToken = sequelize.define('RevokedToken', {
    jti: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false
    },
    exp: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'revoked_tokens',
    timestamps: false
});

module.exports = RevokedToken;