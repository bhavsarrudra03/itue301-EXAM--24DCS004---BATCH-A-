const { EventEmitter } = require('events');

// Custom class extending Node.js EventEmitter
class ParcelEvents extends EventEmitter {}

// One shared instance for the whole application
const parcelEvents = new ParcelEvents();

// Never let a listener error crash the server
parcelEvents.on('error', (err) => {
  console.error('[EVENTS] listener error:', err.message);
});

module.exports = parcelEvents;
