const express = require('express');
const router = express.Router();
const supabase = require('../utils/supabase');
const verifyToken = require('../middleware/verifyToken');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

// POST create reservation
router.post('/reservations', async (req, res) => {
  try {
    const { name, email, phone, date, time, guests, special_requests } = req.body;

    // Save to Supabase
    const { data, error } = await supabase
      .from('restaurant_reservations')
      .insert([{ name, email, phone, date, time, guests, special_requests }])
      .select()
      .single();

    if (error) throw error;

    // Email to guest
    const guestHtml = '<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:32px;border:1px solid #e0d6c8;">'
      + '<h2 style="color:#2c1810;">Hello ' + name + ',</h2>'
      + '<p>Your table reservation at <strong>Hadithi Restaurant</strong> has been confirmed.</p>'
      + '<table style="width:100%;border-collapse:collapse;margin:24px 0;">'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;width:140px;">Date</td><td style="padding:10px 0;font-weight:bold;">' + date + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Time</td><td style="padding:10px 0;font-weight:bold;">' + time + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Guests</td><td style="padding:10px 0;font-weight:bold;">' + guests + '</td></tr>'
      + (special_requests ? '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Notes</td><td style="padding:10px 0;">' + special_requests + '</td></tr>' : '')
      + '</table>'
      + '<p>We look forward to welcoming you. For any changes, please contact us at <a href="mailto:reservations@pazurihotel.com">reservations@pazurihotel.com</a> or call <strong>+254 700 123 456</strong>.</p>'
      + '<p style="margin-top:32px;color:#888;font-size:13px;">— The Team at Pazuri Hotel, Westlands Nairobi</p>'
      + '</div>';

    await resend.emails.send({
      from: 'Hadithi Restaurant <onboarding@resend.dev>',
      to: email,
      subject: 'Your Table Reservation at Hadithi Restaurant',
      html: guestHtml,
    });

    // Email to admin
    const adminHtml = '<div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:32px;border:1px solid #e0d6c8;">'
      + '<h2 style="color:#2c1810;">New Table Reservation</h2>'
      + '<table style="width:100%;border-collapse:collapse;">'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;width:140px;">Name</td><td style="padding:10px 0;font-weight:bold;">' + name + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Email</td><td style="padding:10px 0;">' + email + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Phone</td><td style="padding:10px 0;">' + (phone || 'N/A') + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Date</td><td style="padding:10px 0;font-weight:bold;">' + date + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Time</td><td style="padding:10px 0;font-weight:bold;">' + time + '</td></tr>'
      + '<tr style="border-bottom:1px solid #e0d6c8;"><td style="padding:10px 0;color:#888;">Guests</td><td style="padding:10px 0;">' + guests + '</td></tr>'
      + '<tr><td style="padding:10px 0;color:#888;">Notes</td><td style="padding:10px 0;">' + (special_requests || 'None') + '</td></tr>'
      + '</table>'
      + '</div>';

    await resend.emails.send({
      from: 'Pazuri Reservations <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL,
      subject: 'New Table Reservation - ' + name + ' on ' + date + ' at ' + time,
      html: adminHtml,
    });

    res.json({ success: true, reservation: data });

  } catch (error) {
    console.error('RESERVATION ERROR:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET all reservations (admin only)
router.get('/reservations', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('restaurant_reservations')
      .select('*')
      .order('date', { ascending: true });
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE reservation
router.delete('/reservations/:id', verifyToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('restaurant_reservations')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;