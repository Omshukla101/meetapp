require('dotenv').config();
const { Sequelize } = require('sequelize');

const db = new Sequelize(
    process.env.DB_NAME || 'meeting_booking',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '8977',
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        logging: false
    }
);

module.exports = db;
