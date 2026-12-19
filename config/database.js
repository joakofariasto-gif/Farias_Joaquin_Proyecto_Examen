'use strict';

const { Sequelize } = require('sequelize');
const path = require('node:path');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '..', 'taskmanager.sqlite'),
    logging: false
});

module.exports = sequelize;