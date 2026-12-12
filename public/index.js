const slotsContainer = document.getElementById('slots');
const formContainer = document.getElementById('form-container');
const meetingsContainer = document.getElementById('meetings');

let selectedSlotId = null;

// Load available time slots from backend
async function loadSlots() {
    try {
        const response = await axios.get('/api/slots');
        const slots = response.data;

        slotsContainer.innerHTML = '';

        slots.forEach((slot) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'slot-btn';
            if (slot.id === selectedSlotId) {
                button.classList.add('active');
            }
            button.disabled = slot.availableSlots <= 0;

            const timeSpan = document.createElement('span');
            timeSpan.className = 'slot-time';
            timeSpan.textContent = slot.time;

            const availSpan = document.createElement('span');
            availSpan.className = 'slot-available';
            availSpan.textContent = `${slot.availableSlots} Available`;

            button.appendChild(timeSpan);
            button.appendChild(availSpan);

            button.addEventListener('click', () => {
                selectedSlotId = slot.id;
                highlightSelectedSlot(button);
                showBookingForm(slot);
            });

            slotsContainer.appendChild(button);
        });
    } catch (error) {
        console.error('Failed to load slots:', error);
    }
}

function highlightSelectedSlot(activeButton) {
    document.querySelectorAll('.slot-btn').forEach((btn) => btn.classList.remove('active'));
    activeButton.classList.add('active');
}

// Show booking form on screen when a time slot is clicked
function showBookingForm(slot) {
    formContainer.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'booking-card';

    const note = document.createElement('p');
    note.className = 'selected-time-note';
    note.textContent = `Time: ${slot.time}`;

    const form = document.createElement('form');

    const nameLabel = document.createElement('label');
    nameLabel.textContent = 'Name:';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.name = 'name';
    nameInput.required = true;

    const emailLabel = document.createElement('label');
    emailLabel.textContent = 'Email:';
    const emailInput = document.createElement('input');
    emailInput.type = 'email';
    emailInput.name = 'email';
    emailInput.required = true;

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'book-btn';
    submitBtn.textContent = 'Book';

    form.appendChild(nameLabel);
    form.appendChild(nameInput);
    form.appendChild(emailLabel);
    form.appendChild(emailInput);
    form.appendChild(submitBtn);

    card.appendChild(note);
    card.appendChild(form);
    formContainer.appendChild(card);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Booking...';

        try {
            await axios.post('/api/bookings', {
                name: nameInput.value,
                email: emailInput.value,
                slotId: slot.id
            });

            selectedSlotId = null;
            formContainer.innerHTML = '';

            // Refresh slots and scheduled meetings from backend
            await Promise.all([loadSlots(), loadBookings()]);
        } catch (error) {
            alert(error.response?.data?.message || 'Booking failed');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Book';
        }
    });
}

// Load scheduled meetings from backend and render cards at the bottom
async function loadBookings() {
    try {
        const response = await axios.get('/api/bookings');
        const bookings = response.data;

        meetingsContainer.innerHTML = '';

        if (bookings.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.className = 'empty-state';
            emptyMsg.textContent = 'No scheduled meetings yet.';
            meetingsContainer.appendChild(emptyMsg);
            return;
        }

        bookings.forEach((booking) => {
            const card = document.createElement('div');
            card.className = 'meeting-card';

            const body = document.createElement('div');

            const heading = document.createElement('h3');
            heading.textContent = `Hi ${booking.name},`;

            const text = document.createElement('p');
            text.appendChild(document.createTextNode('Please join the meeting via this '));

            const link = document.createElement('a');
            link.href = booking.meetLink;
            link.textContent = booking.meetLink;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';

            text.appendChild(link);
            text.appendChild(document.createTextNode(` at ${booking.time}.`));

            body.appendChild(heading);
            body.appendChild(text);

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'cancel-btn';
            cancelBtn.textContent = 'Cancel';

            cancelBtn.addEventListener('click', async () => {
                try {
                    await axios.delete(`/api/bookings/${booking.id}`);
                    await Promise.all([loadSlots(), loadBookings()]);
                } catch (error) {
                    alert(error.response?.data?.message || 'Cancel failed');
                }
            });

            card.appendChild(body);
            card.appendChild(cancelBtn);
            meetingsContainer.appendChild(card);
        });
    } catch (error) {
        console.error('Failed to load bookings:', error);
    }
}

// Initial load from backend
loadSlots();
loadBookings();
