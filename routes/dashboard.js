const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');
const verifyToken = require('../middleware/verifyToken');

// GET dashboard stats
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const { data: bookings } = await supabase
      .from('bookings')
      .select('*');
    const { data: reservations } = await supabase
      .from('restaurant_reservations')
      .select('*');
    const { data: rooms } = await supabase
      .from('rooms')
      .select('*');

    const total = bookings.length;
    const pending = bookings.filter(b => b.status === 'pending').length;
    const confirmed = bookings.filter(b => b.status === 'confirmed').length;
    const cancelled = bookings.filter(b => b.status === 'cancelled').length;
    const revenue = bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + (b.total_price || 0), 0);

    res.json({
      totalBookings: total,
      pendingBookings: pending,
      confirmedBookings: confirmed,
      cancelledBookings: cancelled,
      totalRevenue: revenue,
      totalRooms: rooms.length,
      restaurantReservations: reservations.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;