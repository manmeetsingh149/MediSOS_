const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const { sendSMS } = require('./send-sms');
const twilio = require('twilio');
const Together = require('together-ai');
const axios = require('axios');
const { makeCall } = require('./make_call');
const os = require('os');
require('dotenv').config({ path: path.join(__dirname, 'api.env') }); // Enable dotenv configuration
console.log('SerpAPI Key being used:', process.env.SERPAPI_KEY); // Log the API key being used

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// File paths
const PROFILE_FILE = path.join(__dirname, 'profile.json');
const LOCATION_FILE = path.join(__dirname, 'location.json');

// Twilio configuration
const accountSid = '***REMOVED***';
const authToken = '18369d306af962c2a13220b8b703e9c0';
const twilioPhoneNumber = '+18316036958';
const client = twilio(accountSid, authToken);

// Initialize Together.ai client
const together = new Together({
  apiKey: 'cf2d7c0cc2bc9af1ad77c3ed65dfa6cc7795fc41503a1ac64a8e9f3d742a6728'
});

// Add rate limiting for Nominatim
const RATE_LIMIT_DELAY = 1000; // 1 second between requests
let lastNominatimRequest = 0;

// Add caching for Nominatim responses
const locationCache = new Map();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Cache for hospital contacts
const hospitalContactCache = new Map();

// Helper function to validate profile data
const validateProfileData = (data) => {
  const requiredFields = ['name', 'age', 'bloodGroup', 'conditions', 'emergencyContact'];
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    return {
      isValid: false,
      error: `Missing required fields: ${missingFields.join(', ')}`
    };
  }

  if (typeof data.age !== 'number' || data.age <= 0) {
    return {
      isValid: false,
      error: 'Age must be a positive number'
    };
  }

  if (!Array.isArray(data.conditions)) {
    return {
      isValid: false,
      error: 'Conditions must be an array'
    };
  }

  return { isValid: true };
};

// Helper function to validate location data
const validateLocationData = (data) => {
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      error: 'Invalid location data format'
    };
  }

  if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
    return {
      isValid: false,
      error: 'Latitude and longitude must be numbers'
    };
  }

  if (data.latitude < -90 || data.latitude > 90) {
    return {
      isValid: false,
      error: 'Invalid latitude value'
    };
  }

  if (data.longitude < -180 || data.longitude > 180) {
    return {
      isValid: false,
      error: 'Invalid longitude value'
    };
  }

  return { isValid: true };
};

// Helper function to get hospital contact information with caching
async function getHospitalContact(hospitalName, rawLocation) {
  try {
    // Use the provided location data
    const lat = rawLocation.latitude;
    const lng = rawLocation.longitude;

    if (!lat || !lng) {
      throw new Error('Invalid location data');
    }

    // Check cache for location data
    const locationCacheKey = `${lat},${lng}`;
    let locationName = locationCache.get(locationCacheKey)?.name;

    if (!locationName) {
      // Rate limit Nominatim requests
      const now = Date.now();
      const timeSinceLastRequest = now - lastNominatimRequest;
      if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
        await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DELAY - timeSinceLastRequest));
      }
      lastNominatimRequest = Date.now();

      // First, get the location name using reverse geocoding with provided coordinates
      const reverseGeocodeUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`;
      const reverseGeocodeResponse = await axios.get(reverseGeocodeUrl, {
        headers: {
          'User-Agent': 'MediSOS Emergency App'
        }
      });
      const locationData = reverseGeocodeResponse.data;
      
      // Get the most specific location available
      if (locationData.address.city) {
        locationName = locationData.address.city;
      } else if (locationData.address.town) {
        locationName = locationData.address.town;
      } else if (locationData.address.village) {
        locationName = locationData.address.village;
      } else if (locationData.address.county) {
        locationName = locationData.address.county;
      } else if (locationData.address.state) {
        locationName = locationData.address.state;
      } else {
        locationName = locationData.address.country;
      }
      
      // Cache the location
      locationCache.set(locationCacheKey, {
        name: locationName,
        timestamp: Date.now()
      });
    }
    
    console.log('Using location:', locationName);

    // Use the location name in the search query
    const searchQuery = `${hospitalName} hospital contact number`;
    const SERPAPI_KEY = process.env.SERPAPI_KEY;
    
    if (!SERPAPI_KEY) {
      throw new Error('SerpAPI key is not configured');
    }

    const url = `https://serpapi.com/search?q=${encodeURIComponent(searchQuery)}&api_key=${SERPAPI_KEY}&location=${encodeURIComponent(locationName)}&hl=en&google_domain=google.co.in`;
    
    console.log('SerpAPI Request URL:', url);
    
    const response = await axios.get(url, { timeout: 5000 });

    const kg = response.data?.knowledge_graph;
    const local = response.data?.local_results?.places?.[0];

    const result = {
      name: hospitalName,
      phone: kg?.phone || local?.phone || null,
      website: kg?.website || local?.website || null
    };

    // Cache the result
    const cacheKey = `${hospitalName}-${locationName}`;
    hospitalContactCache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });

    return result;
  } catch (error) {
    console.error(`Error fetching contact info for ${hospitalName}:`, error);
    return {
      name: hospitalName,
      phone: null,
      website: null
    };
  }
}

// PUT endpoint for updating profile
app.put('/api/profile', async (req, res) => {
  try {
    const profileData = req.body;
    
    const validation = validateProfileData(profileData);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    await fs.writeFile(
      PROFILE_FILE,
      JSON.stringify(profileData, null, 2),
      'utf8'
    );

    res.json({ message: 'Profile saved successfully' });
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({ error: 'Failed to save profile' });
  }
});

// GET endpoint for retrieving profile
app.get('/api/profile', async (req, res) => {
  try {
    const data = await fs.readFile(PROFILE_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.status(404).json({ error: 'Profile not found' });
    } else {
      console.error('Error reading profile:', error);
      res.status(500).json({ error: 'Failed to read profile' });
    }
  }
});

// Update location data
app.post('/api/location', async (req, res) => {
  try {
    const locationData = req.body;
    
    // Validate location data
    if (!locationData.latitude || !locationData.longitude) {
      return res.status(400).json({ error: 'Invalid location data' });
    }

    // Update location.json with new coordinates
    const locationPath = path.join(__dirname, 'location.json');
    await fs.writeFile(locationPath, JSON.stringify(locationData, null, 2));
    
    console.log('Location updated:', locationData);
    res.json({ message: 'Location updated successfully' });
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// Get current location
app.get('/api/location', async (req, res) => {
  try {
    const locationPath = path.join(__dirname, 'location.json');
    const locationData = JSON.parse(await fs.readFile(locationPath, 'utf8'));
    res.json(locationData);
  } catch (error) {
    console.error('Error reading location:', error);
    res.status(500).json({ error: 'Failed to read location' });
  }
});

// POST endpoint for SOS
app.post('/api/sos', async (req, res) => {
  try {
    console.log('Received POST request to /api/sos');
    const userProfile = req.body.profile;
    
    if (!userProfile) {
      console.error('Profile data missing in request body.');
      return res.status(400).json({ 
        success: false, 
        message: 'Profile data missing in request body.' 
      });
    }

    let smsError = null;
    try {
      await sendSMS(userProfile);
      console.log('SMS sending process completed.');
    } catch (err) {
      if (err.code === 63038 || (err.message && err.message.includes('63038'))) {
        smsError = 'Twilio SMS daily limit exceeded. Skipping SMS, will still make call.';
        console.warn(smsError);
      } else {
        console.error('Error sending SMS:', err);
        return res.status(500).json({ success: false, message: 'Failed to send SMS', error: err.message });
      }
    }

    // Write userProfile to a temporary JSON file
    const tmpProfilePath = path.join(os.tmpdir(), `sos_profile_${Date.now()}.json`);
    await fs.writeFile(tmpProfilePath, JSON.stringify(userProfile));

    // Fire-and-forget: run the Node.js call script (non-blocking)
    try {
      makeCall(tmpProfilePath);
    } catch (err) {
      console.error('Failed to start Node.js call script (non-blocking):', err);
    }

    // Respond to frontend immediately
    res.json({ success: true, message: smsError ? smsError : 'SMS and call triggered.' });
  } catch (err) {
    console.error('Unexpected error in /api/sos:', err);
    res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
  }
});

// Lifestyle recommendation endpoint
app.post('/api/lifestyle-recommendation', async (req, res) => {
  try {
    const { disease } = req.body;
    if (!disease) {
      return res.status(400).json({ error: 'Disease parameter is required' });
    }

    const prompt = `Please provide detailed lifestyle recommendations for managing ${disease}. Include specific advice for:
    1. Diet and nutrition
    2. Exercise and physical activity
    3. Stress management
    4. Sleep habits
    5. Daily routines
    6. Warning signs to watch for
    Format the response in clear sections with bullet points.`;

    const response = await together.chat.completions.create({
      model: "deepseek-ai/DeepSeek-V3",
      messages: [
        {
          role: "system",
          content: "You are a medical AI assistant providing lifestyle recommendations for managing health conditions. Be specific, practical, and evidence-based in your advice. Format your response in plain text without markdown formatting."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    // Clean up any markdown formatting that might still be present
    let recommendations = response.choices[0].message.content;
    recommendations = recommendations
      .replace(/####/g, '') // Remove #### headers
      .replace(/\*\*/g, '') // Remove ** bold markers
      .replace(/\*/g, '')   // Remove * italic markers
      .replace(/#/g, '')    // Remove any remaining # headers
      .trim();              // Remove extra whitespace

    res.json({ recommendations });
  } catch (error) {
    console.error('Error getting lifestyle recommendations:', error);
    res.status(500).json({ error: 'Failed to get lifestyle recommendations' });
  }
});

// POST endpoint for getting hospital contact information
app.post('/api/hospital-contacts', async (req, res) => {
  try {
    const { names, location } = req.body;
    
    if (!Array.isArray(names)) {
      return res.status(400).json({ error: 'Hospital names must be an array' });
    }

    console.log('Received hospital names:', names);
    console.log('Received location:', location);

    // Read the latest location from location.json
    let locationData;
    try {
      const locationFile = await fs.readFile(LOCATION_FILE, 'utf8');
      locationData = JSON.parse(locationFile);
      console.log('Using location from file:', locationData);
    } catch (error) {
      console.error('Error reading location file:', error);
      return res.status(500).json({ error: 'Failed to read location data' });
    }

    const contacts = await Promise.all(
      names.map(name => getHospitalContact(name, locationData))
    );

    res.json(contacts);
  } catch (error) {
    console.error('Error fetching hospital contacts:', error);
    res.status(500).json({ error: 'Failed to fetch hospital contacts' });
  }
});

// GET endpoint for nearby hospitals
app.get('/api/hospitals', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ success: false, error: 'Latitude and longitude are required' });
    }

    const SERPAPI_KEY = process.env.SERPAPI_KEY;
    // Updated SerpAPI query parameters
    const url = `https://serpapi.com/search.json?engine=google_maps&q=hospitals+near+me&ll=@${lat},${lon},15z&type=search&api_key=${SERPAPI_KEY}`;

    console.log('Fetching hospitals from SerpAPI...');
    const response = await axios.get(url);
    console.log('SerpAPI response received');
    
    // Log the full response for debugging
    console.log('SerpAPI response:', JSON.stringify(response.data, null, 2));
    
    // Check for local_results in the response
    const places = response.data.local_results || [];
    console.log('Found places:', places.length);

    if (!Array.isArray(places) || places.length === 0) {
      console.log('No hospitals found in response');
      return res.status(404).json({ 
        success: false, 
        error: 'No hospitals found in SerpAPI response', 
        serpapiData: response.data 
      });
    }

    const hospitals = places.map((place, idx) => {
      console.log('Processing place:', place);
      return {
        id: place.place_id || idx,
        name: place.title,
        location: place.gps_coordinates ? 
          [place.gps_coordinates.latitude, place.gps_coordinates.longitude] : 
          [parseFloat(lat), parseFloat(lon)],
        phone: place.phone || 'Not available',
        website: place.website || 'Not available',
        address: place.address || 'Not available'
      };
    });

    console.log('Processed hospitals:', hospitals);

    res.json({
      success: true,
      hospitals,
      contacts: hospitals.map(hospital => ({
        name: hospital.name,
        phone: hospital.phone,
        website: hospital.website,
      })),
    });
  } catch (error) {
    console.error('Error fetching hospitals from SerpAPI:', error?.response?.data || error.message);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch hospitals', 
      details: error.message, 
      serpapiError: error?.response?.data 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.warn('REMINDER: Hardcoded Twilio credentials in server.js are NOT recommended for production.');
});