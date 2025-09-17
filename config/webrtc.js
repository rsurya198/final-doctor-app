// STUN/TURN server config
module.exports = {
  iceServers: [
    { urls: ["stun:stun.l.google.com:19302", "stun:global.stun.twilio.com:3478"] },
    // For production, configure a TURN server and add here
  ],
};
