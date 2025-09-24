/**
 * Gets user's current coordinates using the browser's geolocation API
 * @returns {Promise<{lat: number, lon: number}>} Object containing latitude and longitude
 */
export async function getLocation() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      err => reject(err)
    );
  });
}

/**
 * Fetches nearby hospital names from OpenStreetMap Overpass API
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<string[]>} Array of hospital names (max 30)
 */
export async function getNearbyHospitalNames(lat, lon) {
  const query = `
    [out:json];
    (
      node["amenity"="hospital"](around:10000,${lat},${lon});
      way["amenity"="hospital"](around:10000,${lat},${lon});
      relation["amenity"="hospital"](around:10000,${lat},${lon});
    );
    out center;
  `;

  try {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const hospitalNames = data.elements
      .map(el => el.tags?.name)
      .filter(Boolean);

    return hospitalNames.slice(0, 30); // up to 30 names
  } catch (error) {
    console.error('Error fetching nearby hospitals:', error);
    throw error;
  }
} 