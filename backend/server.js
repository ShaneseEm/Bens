const express = require('express');
const cors = require('cors');
const path = require('path');
const { pool, initDB, isMemoryMode, memoryStore } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Helper to check if DB is available
function dbAvailable() {
  return pool && !isMemoryMode();
}

function parseId(value) {
  const id = Number.parseInt(value, 10);
  return Number.isNaN(id) ? null : id;
}

function validateReviewPayload(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const rating = Number.parseInt(body.rating, 10);

  if (!name) return 'Name is required';
  if (!text) return 'Text is required';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return 'Rating must be an integer between 1 and 5';
  }

  return null;
}

// API Routes
app.get('/api/rooms', async (req, res) => {
  if (!dbAvailable()) return res.json(memoryStore.rooms);
  try {
    const result = await pool.query('SELECT * FROM rooms');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/rooms/:id', async (req, res) => {
  const roomId = parseId(req.params.id);
  if (!roomId) return res.status(400).json({ error: 'Invalid room id' });

  if (!dbAvailable()) {
    const room = memoryStore.rooms.find(r => r.id === roomId);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    return res.json(room);
  }
  try {
    const result = await pool.query('SELECT * FROM rooms WHERE id = $1', [roomId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/services', async (req, res) => {
  if (!dbAvailable()) return res.json(memoryStore.services);
  try {
    const result = await pool.query('SELECT * FROM services');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/services/:id', async (req, res) => {
  const serviceId = parseId(req.params.id);
  if (!serviceId) return res.status(400).json({ error: 'Invalid service id' });

  if (!dbAvailable()) {
    const service = memoryStore.services.find(s => s.id === serviceId);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    return res.json(service);
  }

  try {
    const result = await pool.query('SELECT * FROM services WHERE id = $1', [serviceId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Service not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/events', async (req, res) => {
  if (!dbAvailable()) return res.json(memoryStore.events);
  try {
    const result = await pool.query('SELECT * FROM events');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/events/:id', async (req, res) => {
  const eventId = parseId(req.params.id);
  if (!eventId) return res.status(400).json({ error: 'Invalid event id' });

  if (!dbAvailable()) {
    const event = memoryStore.events.find(e => e.id === eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    return res.json(event);
  }

  try {
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [eventId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Event not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reviews', async (req, res) => {
  if (!dbAvailable()) return res.json(memoryStore.reviews);
  try {
    const result = await pool.query('SELECT * FROM reviews ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reviews/:id', async (req, res) => {
  const reviewId = parseId(req.params.id);
  if (!reviewId) return res.status(400).json({ error: 'Invalid review id' });

  if (!dbAvailable()) {
    const review = memoryStore.reviews.find(r => r.id === reviewId);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    return res.json(review);
  }

  try {
    const result = await pool.query('SELECT * FROM reviews WHERE id = $1', [reviewId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Review not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  const validationError = validateReviewPayload(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const payload = {
    name: req.body.name.trim(),
    text: req.body.text.trim(),
    rating: Number.parseInt(req.body.rating, 10)
  };

  if (!dbAvailable()) {
    const review = {
      id: memoryStore.reviews.length + 1,
      ...payload
    };
    memoryStore.reviews.push(review);
    return res.status(201).json({ message: 'Review created successfully', review });
  }

  try {
    const result = await pool.query(
      `INSERT INTO reviews (name, text, rating)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [payload.name, payload.text, payload.rating]
    );
    res.status(201).json({ message: 'Review created successfully', review: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings', async (req, res) => {
  if (!dbAvailable()) {
    const booking = {
      id: memoryStore.bookings.length + 1,
      ...req.body,
      created_at: new Date().toISOString()
    };
    memoryStore.bookings.push(booking);
    return res.status(201).json({ message: 'Booking created successfully', booking });
  }
  try {
    const { roomType, fullName, email, phone, checkInDate, rooms, adults, children, checkIn } = req.body;
    const result = await pool.query(
      `INSERT INTO bookings (room_type, full_name, email, phone, check_in_date, rooms, adults, children, check_in)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [roomType, fullName, email, phone, checkInDate, rooms, adults, children, checkIn]
    );
    res.status(201).json({ message: 'Booking created successfully', booking: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/contact', async (req, res) => {
  if (!dbAvailable()) {
    const message = {
      id: memoryStore.contactMessages.length + 1,
      ...req.body,
      created_at: new Date().toISOString()
    };
    memoryStore.contactMessages.push(message);
    return res.status(201).json({ message: 'Message sent successfully', contact: message });
  }
  try {
    const { fullName, email, phone, message } = req.body;
    const result = await pool.query(
      `INSERT INTO contact_messages (full_name, email, phone, message)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [fullName, email, phone, message]
    );
    res.status(201).json({ message: 'Message sent successfully', contact: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings', async (req, res) => {
  if (!dbAvailable()) return res.json(memoryStore.bookings);
  try {
    const result = await pool.query('SELECT * FROM bookings ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Initialize database and start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
