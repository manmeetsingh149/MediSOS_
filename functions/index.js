// Import necessary Firebase modules
const functions = require("firebase-functions");
const admin = require("firebase-admin");

// Initialize Firebase Admin SDK if it hasn't been initialized yet
// This is important for environments where the function might be called multiple times
if (!admin.apps.length) {
  admin.initializeApp();
}

// Get a reference to the Firestore database
const db = admin.firestore();

// HTTPS-triggered function to save user profile data
exports.saveProfile = functions.https.onRequest(async (req, res) => {
  // Enable CORS for frontend access (important for local development and web apps)
  res.set('Access-Control-Allow-Origin', '*');

  // Handle preflight OPTIONS requests for CORS
  if (req.method === 'OPTIONS') {
    // Send response to let browser know options are allowed
    res.set('Access-Control-Allow-Methods', 'POST, PUT');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  // Check if the request method is POST or PUT
  if (req.method !== "POST" && req.method !== "PUT") {
    return res.status(405).json({
      success: false,
      error: "Method Not Allowed. Use POST or PUT."
    });
  }

  const profileData = req.body;
  const { uid, name, age, bloodGroup, conditions, emergencyContact } = profileData;

  // Basic validation: Check for required fields
  if (!uid || !name || age === undefined || !bloodGroup || !conditions || !emergencyContact) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields (uid, name, age, bloodGroup, conditions, emergencyContact)."
    });
  }

  // Validate age is a number and positive
  if (typeof age !== 'number' || age <= 0) {
      return res.status(400).json({
          success: false,
          error: "Age must be a positive number."
      });
  }

  // Validate conditions is an array
  if (!Array.isArray(conditions)) {
      return res.status(400).json({
          success: false,
          error: "Conditions must be an array."
      });
  }


  try {
    // Reference the user document by the provided UID
    const userDocRef = db.collection("users").doc(uid);

    // Set/update the document with the profile data
    await userDocRef.set({
      name: name,
      age: age, // Ensure age is stored as a number
      bloodGroup: bloodGroup,
      conditions: conditions, // conditions should be an array
      emergencyContact: emergencyContact,
      // Add a timestamp for when the profile was last updated
      lastUpdated: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true }); // Use merge: true to avoid overwriting other fields if they exist

    // Send a success response
    return res.status(200).json({
      success: true,
      message: "Profile data saved successfully."
    });

  } catch (error) {
    // Log the error server-side for debugging
    console.error("Error saving profile data:", error);

    // Send an error response
    return res.status(500).json({
      success: false,
      error: "Failed to save profile data.",
      details: error.message // Provide error message details
    });
  }
});

// HTTPS-triggered function to handle SOS alerts
exports.sendSOSAlert = functions.https.onRequest(async (req, res) => {
  // Enable CORS for frontend access
  res.set('Access-Control-Allow-Origin', '*');

  // Handle preflight OPTIONS requests for CORS
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  // Ensure it's a POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  const alertData = req.body;
  const { uid, location, timestamp, profile } = alertData;

  // Basic validation
  if (!uid || !location || !timestamp || !profile) {
    return res.status(400).json({ success: false, error: 'Missing required fields (uid, location, timestamp, profile).' });
  }

  // Validate location structure
  if (!location.latitude || !location.longitude) {
     return res.status(400).json({ success: false, error: 'Invalid location data format.' });
  }

  try {
    // Add a new document to the 'sos_alerts' collection with an auto-generated ID
    const docRef = await db.collection('sos_alerts').add({
      uid: uid,
      location: new admin.firestore.GeoPoint(location.latitude, location.longitude), // Store location as GeoPoint
      timestamp: new Date(timestamp), // Store timestamp as a Firestore Timestamp
      profile: profile, // Store the user profile object
      createdAt: admin.firestore.FieldValue.serverTimestamp() // Add server timestamp for when the alert was received
    });

    console.log('SOS alert saved with ID:', docRef.id);

    return res.status(200).json({ success: true, alertId: docRef.id });

  } catch (error) {
    console.error('Error saving SOS alert:', error);
    return res.status(500).json({ success: false, error: 'Failed to save SOS alert.', details: error.message });
  }
}); 