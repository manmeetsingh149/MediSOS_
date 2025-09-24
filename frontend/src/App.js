import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import WhyUnique from './components/WhyUnique';
import AppShowcase from './components/AppShowcase';
import Profile from './components/Profile';
import Contact from './components/Contact';
import Footer from './components/Footer';
import SOSResponse from './components/SOSResponse';
import LifestyleRecommendation from './components/LifestyleRecommendation';

function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Function to get user's location
    const getUserLocation = () => {
      // Check if the browser supports Geolocation
      if ("geolocation" in navigator) {
        const options = {
          enableHighAccuracy: false,
          timeout: 60000, // Increased to 60 seconds
          maximumAge: 300000 // Allow cached location up to 5 minutes old
        };

        console.log('Requesting location with options:', options);
        console.log('Browser info:', {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          vendor: navigator.vendor
        });
        
        // First try with high accuracy
        navigator.geolocation.getCurrentPosition(
          // Success callback
          (position) => {
            console.log('Raw position data:', position);
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const accuracy = position.coords.accuracy;
            console.log(`Location captured - Latitude: ${latitude}, Longitude: ${longitude}, Accuracy: ${accuracy}m`);
            
            // Save location to local storage
            const locationData = { 
              latitude, 
              longitude,
              accuracy,
              timestamp: position.timestamp
            };
            localStorage.setItem('userLocation', JSON.stringify(locationData));
            console.log('Location saved to localStorage:', locationData);
          },
          // Error callback
          (error) => {
            console.error("Detailed location error:", {
              code: error.code,
              message: error.message,
              PERMISSION_DENIED: error.PERMISSION_DENIED,
              POSITION_UNAVAILABLE: error.POSITION_UNAVAILABLE,
              TIMEOUT: error.TIMEOUT
            });

            // If first attempt fails, try with lower accuracy and longer timeout
            if (error.code === error.POSITION_UNAVAILABLE || error.code === error.TIMEOUT) {
              console.log('First attempt failed, trying with lower accuracy and longer timeout...');
              const fallbackOptions = {
                enableHighAccuracy: false,
                timeout: 120000, // 2 minutes timeout
                maximumAge: 300000 // 5 minutes
              };
              
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  console.log('Fallback position data:', position);
                  const latitude = position.coords.latitude;
                  const longitude = position.coords.longitude;
                  const accuracy = position.coords.accuracy;
                  
                  const locationData = { 
                    latitude, 
                    longitude,
                    accuracy,
                    timestamp: position.timestamp
                  };
                  localStorage.setItem('userLocation', JSON.stringify(locationData));
                  console.log('Fallback location saved to localStorage:', locationData);
                },
                (fallbackError) => {
                  console.error("Fallback location error:", fallbackError);
                  let errorMessage = 'Unable to get your location. Please try the following:\n';
                  errorMessage += '1. Ensure location services are enabled in your system preferences\n';
                  errorMessage += '2. Try moving to an area with better GPS reception\n';
                  errorMessage += '3. Check your internet connection\n';
                  errorMessage += '4. Try refreshing the page';
                  localStorage.setItem('locationError', errorMessage);
                },
                fallbackOptions
              );
            } else {
              let errorMessage = '';
              switch(error.code) {
                case error.PERMISSION_DENIED:
                  errorMessage = "Please enable location services in your browser settings to use this feature.";
                  break;
                case error.POSITION_UNAVAILABLE:
                  errorMessage = "Location information is unavailable. Please check your device's location settings.";
                  break;
                case error.TIMEOUT:
                  errorMessage = "Location request timed out. Please try again.";
                  break;
                case error.UNKNOWN_ERROR:
                  errorMessage = "An unknown error occurred. Please try again later.";
                  break;
              }
              console.error("User-friendly error message:", errorMessage);
              localStorage.setItem('locationError', errorMessage);
            }
          },
          options
        );
      } else {
        console.error("Geolocation is not supported by this browser.");
        localStorage.setItem('locationError', "Your browser doesn't support geolocation. Please use a modern browser.");
      }
    };

    // Request location when the component mounts
    getUserLocation();
  }, []); // Empty dependency array means this effect runs once on mount

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <Router>
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
          <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
          <div className="h-16"></div>
          <Routes>
            <Route path="/sos-response" element={<SOSResponse />} />
            <Route path="/lifestyle-recommendation" element={<LifestyleRecommendation />} />
            <Route path="/" element={
              <>
                <Hero />
                <Features />
                <HowItWorks />
                <WhyUnique />
                <AppShowcase />
                <Profile />
                <Contact />
              </>
            } />
          </Routes>
          <Footer />
        </div>
      </div>
    </Router>
  );
}

export default App; 