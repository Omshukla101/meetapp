const { DataTypes } = require('sequelize');
const db = require('../database/db');

const Slot = db.define('Slot', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    time: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    availableSlots: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 4
    },
    meetLink: {
        type: DataTypes.STRING,
        allowNull: true
    }
});

module.exports = Slot;
