const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all events — for dropdown
router.get('/events', (req, res) => {
  const sql = 'SELECT * FROM events ORDER BY event_date ASC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch events.' });
    res.status(200).json(results);
  });
});

// POST — register for event
router.post('/', (req, res) => {
  const { first_name, last_name, email, phone, event_id, tickets } = req.body;

  if (!first_name || !last_name || !email || !phone || !event_id || !tickets) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  // Check for duplicate registration
  const checkSql = 'SELECT * FROM registrations WHERE email = ? AND event_id = ?';
  db.query(checkSql, [email, event_id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Server error.' });

    if (results.length > 0) {
      return res.status(400).json({ error: 'You have already registered for this event!' });
    }

    const sql = 'INSERT INTO registrations (first_name, last_name, email, phone, event_id, tickets) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [first_name, last_name, email, phone, event_id, tickets], (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to register.' });
      res.status(201).json({ message: 'Registration successful!' });
    });
  });
});

// GET all registrations — for admin
router.get('/', (req, res) => {
  const sql = `
    SELECT r.id, r.first_name, r.last_name, r.email, 
    r.phone, e.name as event_name, r.tickets, r.registered_at 
    FROM registrations r 
    JOIN events e ON r.event_id = e.id 
    ORDER BY r.registered_at DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch registrations.' });
    res.status(200).json(results);
  });
});

module.exports = router;
