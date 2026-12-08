const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

/**
 * Registers the parcel-booked SMS simulation listener once at server startup.
 */
function registerNotificationListener() {
  if (isRegistered) return;
  isRegistered = true;

  parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
    try {
      console.log(`[NOTIFY] start ${new Date().toISOString()}`);
      setTimeout(() => {
        try {
          console.log(
            `[NOTIFY] SMS -> To: ${email} | Parcel ${trackingId} to ${destinationCity} booked`
          );
          console.log(`[NOTIFY] done ${new Date().toISOString()}`);
        } catch (innerErr) {
          console.error('[NOTIFY] delayed error:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[NOTIFY] listener error:', err.message);
    }
  });
}

module.exports = registerNotificationListener;
