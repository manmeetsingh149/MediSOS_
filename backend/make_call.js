const fs = require('fs');
const twilio = require('twilio');

// Twilio credentials (use the same as in your backend)
const accountSid = 'AC8fa32356af1ae67482c2c68a0a02467e';
const authToken = '18369d306af962c2a13220b8b703e9c0';
const twilioPhoneNumber = '+13074174899'; // Your Twilio number
const toPhoneNumber = '+918920230448';   // Destination number

const client = twilio(accountSid, authToken);

// Helper to spell out numbers digit by digit for TTS
function spellOutNumber(number) {
  if (!number) return 'Unknown';
  // Remove non-digits except digits, then join digits with spaces
  return number.replace(/\D/g, '').split('').join(' ');
}

// Helper to format blood group for TTS
function formatBloodGroup(bg) {
  if (!bg) return 'Unknown';
  return bg.replace('+', ' positive').replace('-', ' negative');
}

// Helper to build the emergency message
function buildEmergencyMessage(userDetails) {
  if (userDetails) {
    const name = userDetails.name || 'Unknown';
    const bloodGroup = formatBloodGroup(userDetails.bloodGroup || 'Unknown');
    const conditions = (userDetails.conditions || []).join(', ') || 'None';
    const phoneSpelled = spellOutNumber(userDetails.phone || '');
    return `This is an emergency call from MediSOS. Name: ${name}. Blood group: ${bloodGroup}. Medical conditions: ${conditions}. Phone number, digit by digit: ${phoneSpelled}. Please help immediately.`;
  }
  return 'This is an emergency call from MediSOS. Please help immediately.';
}

// Main function to make the call
async function makeCall(profilePath) {
  let userDetails = null;
  if (profilePath) {
    try {
      userDetails = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    } catch (e) {
      console.error('Error reading user profile:', e);
    }
  }

  const twiml = `<Response><Say voice="alice" language="en-IN">${buildEmergencyMessage(userDetails)}</Say></Response>`;

  try {
    const call = await client.calls.create({
      twiml,
      to: toPhoneNumber,
      from: twilioPhoneNumber,
    });
    console.log('Call initiated. SID:', call.sid);
  } catch (err) {
    console.error('Error making call:', err);
  }
}

// If run directly, accept a profile path argument
if (require.main === module) {
  const profilePath = process.argv[2];
  makeCall(profilePath);
}

// Export for use in other modules
module.exports = { makeCall }; 