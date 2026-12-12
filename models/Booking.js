const { DataTypes } = require('sequelize');
const db = require('../database/db');

const Booking = db.define('Booking', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false
    },
    slotId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = Booking;
