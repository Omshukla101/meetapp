# Meeting Booking App

A simple backend-controlled meeting slot booking application built with **Express**, **Sequelize**, **MySQL**, **HTML/CSS/JavaScript**, **Axios**, and the **Google Meet REST API**.

## Features

- Backend-controlled time slots & seat availability stored in MySQL
- Click a time slot to open the booking form (`Name`, `Email`)
- Generates & assigns a Google Meet link per time slot via Google Meet API (with demo link fallback if OAuth credentials are not configured)
- Displays scheduled meetings in cards with clickable Meet links
- Cancel a booking to remove it and restore slot availability

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and update your MySQL credentials (`DB_NAME`, `DB_USER`, `DB_PASS`, `DB_HOST`).
3. Start the server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

## Connecting Real Google Meet API

1. Enable **Google Meet REST API** in Google Cloud Console.
2. Create an OAuth 2.0 Web Client ID with redirect URI `http://localhost:3000/auth/google/callback`.
3. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env`.
4. Restart the server, visit `http://localhost:3000/auth/google`, authorize, and save the returned `GOOGLE_REFRESH_TOKEN` in `.env`.
