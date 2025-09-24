import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPinIcon, VideoCameraIcon, BeakerIcon, BuildingOfficeIcon, PhoneIcon as OutlinePhoneIcon } from '@heroicons/react/24/outline';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const SOSResponse = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [hospitalContacts, setHospitalContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const getUserLocation = () => {
      if (location.state && location.state.location) {
        setUserLocation([location.state.location.latitude, location.state.location.longitude]);
      } else {
        // Try to get location from browser
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setUserLocation([position.coords.latitude, position.coords.longitude]);
            },
            (error) => {
              console.error("Error getting location:", error);
              // Fallback to default location if geolocation fails
              setUserLocation([28.689050674438477, 77.34034729003906]);
            }
          );
        } else {
          // Fallback to default location if geolocation is not supported
          setUserLocation([28.689050674438477, 77.34034729003906]);
        }
      }
    };

    getUserLocation();
  }, [location.state]);

  useEffect(() => {
    const fetchNearbyHospitals = async (lat, lon) => {
      try {
        setLoading(true);
        // Fetch nearby hospitals using coordinates
        const response = await fetch(`http://localhost:5001/api/hospitals?lat=${lat}&lon=${lon}`);
        if (!response.ok) {
          throw new Error('Failed to fetch hospitals');
        }
        const data = await response.json();
        setHospitals(data.hospitals);
        setHospitalContacts(data.contacts);
      } catch (err) {
        console.error("Error fetching hospitals:", err);
        setError("Could not fetch nearby hospital data.");
        setHospitals([]); // Clear hospitals on error
        setHospitalContacts([]);
      } finally {
        setLoading(false);
      }
    };

    if (userLocation) {
      fetchNearbyHospitals(userLocation[0], userLocation[1]);
    }
  }, [userLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emergency-red mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading emergency response...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Emergency Response
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Help is on the way. Here's what you need to know:
          </p>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column for info sections */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recommended Medicine Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  <BeakerIcon className="h-6 w-6 text-emergency-red mr-2" />
                  Recommended First Response Medicine
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Aspirin (Chewable)</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm"><strong>Dosage:</strong> 300 mg (1 adult tablet)</p>
                <p className="text-gray-600 dark:text-gray-300 text-sm"><strong>Use:</strong> Helps thin the blood and reduce clot formation.</p>
                <p className="text-gray-600 dark:text-gray-300 text-sm"><strong>How:</strong> The person should chew, not swallow, the tablet for faster absorption.</p>
              </div>
            </div>

            {/* Hospital Info Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  <BuildingOfficeIcon className="h-6 w-6 text-emergency-red mr-2" />
                  Nearby Hospital Information
                </h2>
              </div>
              <div className="p-6 space-y-4">
                {loading && (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emergency-red mx-auto"></div>
                    <p className="mt-2 text-gray-600 dark:text-gray-300">Getting nearby hospitals...</p>
                  </div>
                )}

                {error && (
                  <p className="text-red-600 dark:text-red-400 text-center">{error}</p>
                )}

                {!loading && !error && hospitals.length > 0 && (
                  <ul className="space-y-4">
                    {hospitals.map((hospital) => {
                      const contact = hospitalContacts.find(c => c.name === hospital.name);
                      return (
                        <li key={hospital.id} className="border border-gray-200 dark:border-gray-700 rounded-md p-4 bg-gray-50 dark:bg-gray-700">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{hospital.name}</h3>
                          {contact?.phone && (
                            <p className="text-gray-600 dark:text-gray-300 text-sm flex items-center">
                              <OutlinePhoneIcon className="h-4 w-4 text-emergency-red mr-1" />
                              <strong>Phone:</strong> {contact.phone}
                            </p>
                          )}
                          {contact?.website && (
                            <p className="text-gray-600 dark:text-gray-300 text-sm">
                              <strong>Website:</strong>{' '}
                              <a
                                href={contact.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emergency-red hover:underline"
                              >
                                {contact.website}
                              </a>
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}

                {!loading && !error && hospitals.length === 0 && (
                  <p className="text-gray-600 dark:text-gray-300 text-center">No hospitals found nearby.</p>
                )}
              </div>
            </div>

            {/* First Aid Video Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  <VideoCameraIcon className="h-6 w-6 text-emergency-red mr-2" />
                  First Aid Video
                </h2>
              </div>
              <div className="p-6">
                <div className="aspect-w-16 aspect-h-9 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <video 
                    src="/cpr.mp4"
                    controls 
                    loop 
                    autoPlay 
                    className="w-full h-full object-cover rounded-lg"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            </div>
          </div>

          {/* Right column for the map */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden lg:sticky lg:top-8">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  <MapPinIcon className="h-6 w-6 text-emergency-red mr-2" />
                  Your Location & Nearby
                </h2>
              </div>
              <div className="h-[300px] lg:h-[400px] w-full">
                <MapContainer
                  center={userLocation}
                  zoom={13}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  {/* User Location Marker */}
                  <Marker position={userLocation}>
                    <Popup>Your Location</Popup>
                  </Marker>
                  {/* Hospital Markers */}
                  {!loading && !error && hospitals.map((hospital) => (
                    <Marker key={hospital.id} position={hospital.location}>
                      <Popup>
                        <div className="text-sm">
                          <p className="font-semibold">{hospital.name}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SOSResponse; 