const app = require('./app');
const db = require('./database/db');
const { seedSlots } = require('./models');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await db.authenticate();
        console.log('MySQL connected successfully.');

        await db.sync();
        await seedSlots();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
}

startServer();
