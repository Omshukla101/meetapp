const db = require('../database/db');
const { Slot, Booking } = require('../models');
const { createGoogleMeetLink } = require('../utils/googleMeet');

// GET /api/slots - Backend sends all slots and remaining availability
async function getSlots(req, res) {
    try {
        const slots = await Slot.findAll({
            order: [['id']]
        });
        res.json(slots);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to fetch slots' });
    }
}

// GET /api/bookings - Backend sends all scheduled meetings with slot time & meetLink
async function getBookings(req, res) {
    try {
        const bookings = await Booking.findAll({
            include: [
                {
                    model: Slot,
                    attributes: ['time', 'meetLink']
                }
            ],
            order: [['id', 'ASC']]
        });

        const formatted = bookings.map((b) => ({
            id: b.id,
            name: b.name,
            email: b.email,
            slotId: b.slotId,
            time: b.Slot?.time || 'N/A',
            meetLink: b.Slot?.meetLink || ''
        }));

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to fetch bookings' });
    }
}

// POST /api/bookings - Book a slot, reduce available count, and attach Google Meet link
async function createBooking(req, res) {
    const { name, email, slotId } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !slotId) {
        return res.status(400).json({ message: 'Name, email, and slotId are required' });
    }

    const transaction = await db.transaction();

    try {
        const slot = await Slot.findByPk(slotId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!slot) {
            await transaction.rollback();
            return res.status(404).json({ message: 'Time slot not found' });
        }

        if (slot.availableSlots <= 0) {
            await transaction.rollback();
            return res.status(400).json({ message: 'No seats available in this slot' });
        }

        // Create Google Meet link once per time slot (shared by attendees of that slot)
        if (!slot.meetLink) {
            slot.meetLink = await createGoogleMeetLink();
        }

        slot.availableSlots -= 1;
        await slot.save({ transaction });

        const booking = await Booking.create(
            {
                name: name.trim(),
                email: email.trim(),
                slotId: slot.id
            },
            { transaction }
        );

        await transaction.commit();

        res.status(201).json({
            message: 'Meeting booked successfully',
            booking: {
                id: booking.id,
                name: booking.name,
                email: booking.email,
                slotId: slot.id,
                time: slot.time,
                meetLink: slot.meetLink
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error(error);
        res.status(500).json({ message: error.message || 'Booking failed' });
    }
}

// DELETE /api/bookings/:id - Cancel meeting and restore slot availability
async function cancelBooking(req, res) {
    const transaction = await db.transaction();

    try {
        const booking = await Booking.findByPk(req.params.id, { transaction });

        if (!booking) {
            await transaction.rollback();
            return res.status(404).json({ message: 'Booking not found' });
        }

        const slot = await Slot.findByPk(booking.slotId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (slot) {
            slot.availableSlots += 1;
            await slot.save({ transaction });
        }

        await booking.destroy({ transaction });
        await transaction.commit();

        res.json({ message: 'Meeting cancelled successfully' });
    } catch (error) {
        await transaction.rollback();
        console.error(error);
        res.status(500).json({ message: 'Failed to cancel booking' });
    }
}

module.exports = {
    getSlots,
    getBookings,
    createBooking,
    cancelBooking
};
