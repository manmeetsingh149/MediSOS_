import React, { useState } from 'react';
import { ShieldCheckIcon, UserGroupIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';
import { db } from '../firebase';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Hero = () => {
  const [alertStatus, setAlertStatus] = useState(null); // null, 'sending', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const trustBadges = [
    {
      icon: UserGroupIcon,
      text: 'Trusted by 10K+ users',
    },
    {
      icon: ShieldCheckIcon,
      text: 'Secure & Private',
    },
    {
      icon: BuildingOfficeIcon,
      text: 'Hospital Integrated',
    },
  ];

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      console.error('Geolocation is not supported by your browser');
      return;
    }

    // First try with high accuracy
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Location obtained:', position.coords);
          resolve(position);
        },
        (error) => {
          console.error('Detailed location error:', error);
          
          // Try again with lower accuracy and longer timeout
          navigator.geolocation.getCurrentPosition(
            (position) => {
              console.log('Location obtained with lower accuracy:', position.coords);
              resolve(position);
            },
            (fallbackError) => {
              console.error('Fallback location error:', fallbackError);
              reject(fallbackError);
            },
            {
              enableHighAccuracy: false,
              timeout: 10000,
              maximumAge: 0
            }
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    });
  };

  const handleSOSClick = async () => {
    try {
      setAlertStatus('sending');
      
      // Get user's actual location
      const position = await getUserLocation();
      const locationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        timestamp: new Date().toISOString()
      };

      console.log('Sending location data:', locationData); // Debug log

      // Send location to server
      const response = await fetch('http://localhost:5001/api/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(locationData),
      });

      if (!response.ok) {
        throw new Error('Failed to send location to server');
      }

      const data = await response.json();
      console.log('Location saved:', data);
      
      // Save location to Firebase
      try {
        await addDoc(collection(db, 'userLocations'), locationData);
        console.log("Location saved to Firebase");
      } catch (firebaseError) {
        console.error("Error saving location to Firebase:", firebaseError);
      }

      // --- SOS API CALL ---
      // Fetch user profile from Firestore
      let userProfile = {
        name: "Test User",
        bloodGroup: "O+",
        conditions: ["None"],
        emergencyContact: "+911234567890"
      };
      try {
        const profileRef = doc(db, "profiles", "currentUserProfile");
        const docSnap = await getDoc(profileRef);
        if (docSnap.exists()) {
          userProfile = docSnap.data();
        } else {
          console.warn("No user profile found, using default values.");
        }
      } catch (profileError) {
        console.error("Error fetching user profile for SOS:", profileError);
      }
      await fetch('http://localhost:5001/api/sos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ profile: userProfile }),
      });
      // --- END SOS API CALL ---

      setAlertStatus('success');
      alert('SOS alert sent successfully!');
      
      // Navigate to SOS response page with coordinates
      navigate('/sos-response', { state: { location: locationData } });
    } catch (err) {
      setAlertStatus('error');
      setErrorMessage(err.message || 'Failed to send SOS alert.');
      alert('Failed to send SOS alert.');
    }
  };

  return (
    <section 
      id="home" 
      className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
    >
      {/* Background overlay for dark mode */}
      <div className="absolute inset-0 bg-emergency-red/5 dark:bg-emergency-red/10 mix-blend-multiply" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Emergency Help,{' '}
              <span className="text-emergency-red">One Tap Away</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto lg:mx-0">
              Instant alerts. Medical history shared. Help on the way.
            </p>

            {/* SOS Button */}
            <button
              onClick={handleSOSClick}
              disabled={alertStatus === 'sending'}
              className="group relative inline-flex items-center justify-center px-8 py-4 text-xl font-bold text-white bg-emergency-red rounded-full shadow-lg hover:bg-emergency-red-dark focus:outline-none focus:ring-2 focus:ring-emergency-red focus:ring-offset-2 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="absolute inset-0 rounded-full bg-emergency-red animate-ping opacity-20 group-hover:opacity-30" />
              <span className="relative">
                {alertStatus === 'sending' ? 'Sending SOS...' : 'SOS'}
              </span>
            </button>

            {/* Feedback Messages */}
            {alertStatus === 'success' && (
              <p className="mt-4 text-green-600 dark:text-green-400 font-semibold text-lg">SOS Alert Sent Successfully.</p>
            )}
            {alertStatus === 'error' && (
              <p className="mt-4 text-red-600 dark:text-red-400 font-semibold text-lg">Error: {errorMessage}</p>
            )}

            {/* Trust Badges */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {trustBadges.map((badge, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center lg:items-start space-y-2"
                >
                  <badge.icon className="h-8 w-8 text-emergency-red" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {badge.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
              <div className="mt-3 sm:mt-0 sm:ml-3">
                <button
                  onClick={() => navigate('/lifestyle-recommendation')}
                  className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 md:py-4 md:text-lg md:px-10"
                >
                  Get Lifestyle Recommendations
                </button>
              </div>
            </div>
          </div>

          {/* Right side - App Preview */}
          <div className="relative hidden lg:block">
            <div className="relative w-full aspect-[4/3] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
              {/* Image for app preview */}
              <img 
                src="/image.jpg" // Path relative to the public folder
                alt="App Preview Screenshot" 
                className="w-full h-full object-cover"
              />
              {/* Decorative elements */}
              {/* Removed decorative elements for clarity with image */}
              {/* <div className="absolute top-4 left-4 w-16 h-16 bg-emergency-red/10 rounded-full blur-xl" /> */}
              {/* <div className="absolute bottom-4 right-4 w-24 h-24 bg-emergency-red/10 rounded-full blur-xl" /> */}
            </div>
          </div>
        </div>
      </div>

      {/* Background decorative elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emergency-red/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emergency-red/5 rounded-full blur-3xl" />
    </section>
  );
};

export default Hero; 