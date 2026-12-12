const Slot = require('./Slot');
const Booking = require('./Booking');

// One time slot can have multiple bookings
Slot.hasMany(Booking, { foreignKey: 'slotId', onDelete: 'CASCADE' });
Booking.belongsTo(Slot, { foreignKey: 'slotId' });

// Seed default backend-controlled slots if table is empty
async function seedSlots() {
    const count = await Slot.count();
    if (count === 0) {
        await Slot.bulkCreate([
            { time: '2:00 PM', availableSlots: 4 },
            { time: '2:30 PM', availableSlots: 4 },
            { time: '3:00 PM', availableSlots: 4 },
            { time: '3:30 PM', availableSlots: 4 }
        ]);
        console.log('Default time slots seeded into MySQL.');
    }
}

module.exports = { Slot, Booking, seedSlots };
