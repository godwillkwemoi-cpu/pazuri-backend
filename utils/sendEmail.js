const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

async function sendBookingConfirmation(booking) {
  await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: booking.email,
    subject: `✅ Booking Confirmed — ${booking.booking_ref} | Pazuri Hotel`,
    html: `
      <div style="font-family:Georgia,serif;max-width:600px;margin:auto;background:#F5EFE0;padding:40px;">
        <h1 style="color:#2C1A0E;font-size:28px;letter-spacing:4px;">PAZURI HOTEL</h1>
        <hr style="border:none;border-top:2px solid #C9A84C;margin:16px 0;" />
        <h2 style="color:#3B5249;">Booking Confirmed ✓</h2>
        <p style="color:#1C1C1C;">Dear ${booking.guest_name},</p>
        <p style="color:#1C1C1C;">Your reservation has been received. Here are your details:</p>
        <table style="width:100%;margin:24px 0;border-collapse:collapse;">
          <tr style="background:#fff;">
            <td style="padding:12px;color:#C9A84C;"><strong>Reference</strong></td>
            <td style="padding:12px;">${booking.booking_ref}</td>
          </tr>
          <tr style="background:#f9f4ea;">
            <td style="padding:12px;color:#C9A84C;"><strong>Room</strong></td>
            <td style="padding:12px;">${booking.room_type}</td>
          </tr>
          <tr style="background:#fff;">
            <td style="padding:12px;color:#C9A84C;"><strong>Check-in</strong></td>
            <td style="padding:12px;">${booking.check_in}</td>
          </tr>
          <tr style="background:#f9f4ea;">
            <td style="padding:12px;color:#C9A84C;"><strong>Check-out</strong></td>
            <td style="padding:12px;">${booking.check_out}</td>
          </tr>
          <tr style="background:#fff;">
            <td style="padding:12px;color:#C9A84C;"><strong>Guests</strong></td>
            <td style="padding:12px;">${booking.guests}</td>
          </tr>
        </table>
        <hr style="border:none;border-top:1px solid #C9A84C;" />
        <p style="color:#3B5249;font-size:13px;margin-top:16px;">
          📍 Westlands, Nairobi, Kenya &nbsp;|&nbsp; 
          📞 +254 700 123 456 &nbsp;|&nbsp;
          ✉️ reservations@pazurihotel.com
        </p>
        <p style="color:#C9A84C;font-style:italic;margin-top:16px;">Karibu Pazuri Hotel 🌿</p>
      </div>
    `
  });
}

async function sendStaffNotification(booking) {
  await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: process.env.ADMIN_EMAIL,
    subject: `🔔 New Booking — ${booking.booking_ref} | ${booking.guest_name}`,
    html: `
      <div style="font-family:Georgia,serif;max-width:600px;margin:auto;padding:40px;">
        <h2 style="color:#2C1A0E;">New Booking Received</h2>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Reference</strong></td><td>${booking.booking_ref}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Guest</strong></td><td>${booking.guest_name}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Email</strong></td><td>${booking.email}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Phone</strong></td><td>${booking.phone}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Room</strong></td><td>${booking.room_type}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Check-in</strong></td><td>${booking.check_in}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Check-out</strong></td><td>${booking.check_out}</td></tr>
          <tr><td style="padding:8px;color:#C9A84C;"><strong>Guests</strong></td><td>${booking.guests}</td></tr>
        </table>
      </div>
    `
  });
}

async function sendCancellationEmail(booking) {
  await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: booking.email,
    subject: `Booking Cancelled — ${booking.booking_ref} | Pazuri Hotel`,
    html: `
      <div style="font-family:Georgia,serif;max-width:600px;margin:auto;background:#F5EFE0;padding:40px;">
        <h1 style="color:#2C1A0E;letter-spacing:4px;">PAZURI HOTEL</h1>
        <hr style="border:none;border-top:2px solid #C9A84C;" />
        <h2 style="color:#C4622D;">Booking Cancelled</h2>
        <p>Dear ${booking.guest_name},</p>
        <p>Your booking <strong>${booking.booking_ref}</strong> has been cancelled.</p>
        <p>If this was an error please contact us immediately:</p>
        <p>📞 +254 700 123 456</p>
        <p>✉️ reservations@pazurihotel.com</p>
        <p style="color:#C9A84C;font-style:italic;margin-top:16px;">Asante — Pazuri Hotel 🌿</p>
      </div>
    `
  });
}

module.exports = { 
  sendBookingConfirmation, 
  sendStaffNotification, 
  sendCancellationEmail 
};