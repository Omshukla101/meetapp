require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const bookingRoutes = require('./routers/bookingRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', bookingRoutes);

module.exports = app;
