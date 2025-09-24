// Canonical Twilio credentials for MediSOS project
const twilio = require('twilio');

// Your Twilio Account SID and Auth Token (keep secret!)
const accountSid = 'AC8fa32356af1ae67482c2c68a0a02467e';
const authToken = '18369d306af962c2a13220b8b703e9c0';

console.log('Twilio credentials in backend:', accountSid, authToken);

const client = twilio(accountSid, authToken);

// List of phone numbers to send SMS to
const phoneNumbers = [
    '+918920230448',
    '+919891796284',
    
    // Add more numbers here (e.g., nearby hospitals)
];

// Function to send SMS to all numbers
async function sendSMS(userProfile) { // Accept userProfile as an argument
    const message = `🚨 Emergency Alert from MediSOS!\nUser: ${userProfile.name || 'N/A'}\nBlood Group: ${userProfile.bloodGroup || 'N/A'}\nConditions: ${userProfile.conditions && userProfile.conditions.length > 0 ? userProfile.conditions.join(', ') : 'None'}\nEmergency Contact: ${userProfile.emergencyContact || 'N/A'}\n\nPlease respond immediately.`;

    try {
        console.log('Attempting to send SMS with profile data...');
        const promises = phoneNumbers.map(to => 
            client.messages.create({
                body: message,
                to: to,
                from: '+13074174899'  // Your Twilio number
            })
        );

        const results = await Promise.all(promises);
        results.forEach(result => {
            console.log(`Message sent to ${result.to} with SID: ${result.sid}`);
        });
         console.log('SMS sending process completed.');
    } catch (error) {
        console.error('Error sending messages:', error);
        throw error; // Re-throw the error to be caught by the server handler
    }
}

// Export the sendSMS function
module.exports = { sendSMS }; 