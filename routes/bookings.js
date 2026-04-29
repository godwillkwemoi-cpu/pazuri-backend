const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');
const { 
  sendBookingConfirmation, 
  sendStaffNotification,
  sendCancellationEmail
} = require('../utils/sendEmail');
const verifyToken = require('../middleware/verifyToken');

// POST create booking
router.post('/', async (req, res) => {
  try {
    const booking_ref = 'PAZ-' + Date.now().toString().slice(-6);
    const booking = { ...req.body, booking_ref, status: 'pending' };
    const { data, error } = await supabase
      .from('bookings')
      .insert([booking])
      .select()
      .single();
    if (error) throw error;
    await sendBookingConfirmation(data);
    await sendStaffNotification(data);
    res.json({ success: true, bookingRef: booking_ref, booking: data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all bookings (admin only)
router.get('/', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single booking
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(404).json({ error: 'Booking not found' });
  }
});

// PATCH update status
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    if (status === 'cancelled') await sendCancellationEmail(data);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE booking
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;