const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');

// GET all rooms
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .order('price', { ascending: true });
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET available rooms by date
router.get('/available', async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    if (!checkIn || !checkOut) {
      return res.status(400).json({ error: 'checkIn and checkOut dates are required' });
    }
    const { data: booked } = await supabase
      .from('bookings')
      .select('room_id')
      .lt('check_in', checkOut)
      .gt('check_out', checkIn)
      .neq('status', 'cancelled');
    const bookedIds = booked.map(b => b.room_id).filter(Boolean);
    let query = supabase.from('rooms').select('*').eq('is_available', true);
    if (bookedIds.length > 0) {
      query = query.not('id', 'in', `(${bookedIds.join(',')})`);
    }
    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single room
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(404).json({ error: 'Room not found' });
  }
});

module.exports = router;