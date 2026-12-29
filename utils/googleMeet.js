const { google } = require('googleapis');
const axios = require('axios');

function getOAuthClient() {
    return new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback'
    );
}

// Step 1: Generate Google login URL for one-time OAuth setup
function getAuthUrl() {
    const oauth2Client = getOAuthClient();
    return oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: ['https://www.googleapis.com/auth/meetings.space.created']
    });
}

// Step 2: Exchange auth code for refresh token
async function getTokensFromCode(code) {
    const oauth2Client = getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
}

// Fallback demo link generator when Google OAuth credentials are not configured yet
function generateDemoMeetLink() {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    const part = (len) =>
        Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `https://meet.google.com/${part(3)}-${part(4)}-${part(3)}`;
}

// Create a real Google Meet space using Google Meet REST API + Axios
async function createGoogleMeetLink() {
    const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;

    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
        console.warn('Google Meet API credentials missing in .env -> using demo Meet link.');
        return generateDemoMeetLink();
    }

    try {
        const oauth2Client = getOAuthClient();
        oauth2Client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

        const { token } = await oauth2Client.getAccessToken();

        const response = await axios.post(
            'https://meet.googleapis.com/v2/spaces',
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data.meetingUri;
    } catch (error) {
        console.error(
            'Google Meet API error:',
            error.response?.data || error.message,
            '-> Visit http://localhost:' + (process.env.PORT || 3000) + '/auth/google to get a matching GOOGLE_REFRESH_TOKEN. Using demo Meet link for now.'
        );
        return generateDemoMeetLink();
    }
}

module.exports = {
    getAuthUrl,
    getTokensFromCode,
    createGoogleMeetLink
};
