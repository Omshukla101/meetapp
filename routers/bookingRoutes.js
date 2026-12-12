const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { getAuthUrl, getTokensFromCode } = require('../utils/googleMeet');

// Meeting slot & booking APIs
router.get('/api/slots', bookingController.getSlots);
router.get('/api/bookings', bookingController.getBookings);
router.post('/api/bookings', bookingController.createBooking);
router.delete('/api/bookings/:id', bookingController.cancelBooking);

// One-time Google OAuth setup routes for getting GOOGLE_REFRESH_TOKEN
router.get('/auth/google', (req, res) => {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return res.status(400).send('Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env first.');
    }
    res.redirect(getAuthUrl());
});

router.get('/auth/google/callback', async (req, res) => {
    try {
        const tokens = await getTokensFromCode(req.query.code);
        res.send(`
            <h2>Google Meet OAuth Connected!</h2>
            <p>Copy this refresh token into your <code>.env</code> file as <b>GOOGLE_REFRESH_TOKEN</b> and restart the server:</p>
            <pre style="background:#f4f4f4;padding:12px;border:1px solid #ccc;">${tokens.refresh_token || 'No refresh token returned (try revoking app access in Google Account and re-authorizing).'}</pre>
        `);
    } catch (error) {
        console.error(error);
        res.status(500).send('Failed to authenticate with Google.');
    }
});

module.exports = router;
