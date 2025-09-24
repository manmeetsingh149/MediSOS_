import React from 'react';
import {
  PhoneIcon,
  MapPinIcon,
  HeartIcon,
  ShieldCheckIcon,
  ClockIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

const AppShowcase = () => {
  const features = [
    {
      icon: PhoneIcon,
      title: 'Tap to Alert',
      description: 'One-tap emergency alert system for instant response.',
    },
    {
      icon: MapPinIcon,
      title: 'Real-Time Location',
      description: 'Precise location sharing with emergency responders.',
    },
    {
      icon: HeartIcon,
      title: 'First Aid Tips',
      description: 'Quick access to emergency medical guidance.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Secure & Private',
      description: 'Your data is encrypted and protected.',
    },
    {
      icon: ClockIcon,
      title: '24/7 Support',
      description: 'Round-the-clock emergency response system.',
    },
    {
      icon: UserGroupIcon,
      title: 'Family Notifications',
      description: 'Automatic alerts to your emergency contacts.',
    },
  ];

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Phone Frame */}
          <div className="relative lg:order-1 order-2">
            {/* Phone Frame */}
            <div className="relative mx-auto w-[280px] h-[580px] bg-gray-900 dark:bg-gray-800 rounded-[3rem] shadow-2xl overflow-hidden">
              {/* Phone Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-gray-900 dark:bg-gray-800 rounded-b-3xl z-10" />
              
              {/* Screen Content */}
              <div className="absolute inset-0 m-2 bg-white dark:bg-gray-900 rounded-[2.5rem] overflow-hidden">
                {/* App Screenshot/Animation Placeholder */}
                <div className="relative h-full bg-gradient-to-br from-emergency-red/5 to-purple-500/5 dark:from-emergency-red/10 dark:to-purple-500/10">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center p-6">
                      <div className="w-16 h-16 bg-emergency-red/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <PhoneIcon className="h-8 w-8 text-emergency-red" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        MediSOS App
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Emergency help at your fingertips
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute top-1/2 -left-4 w-8 h-32 bg-gray-900 dark:bg-gray-800 rounded-l-lg" />
              <div className="absolute top-1/2 -right-4 w-8 h-32 bg-gray-900 dark:bg-gray-800 rounded-r-lg" />
            </div>

            {/* Background Glow */}
            <div className="absolute -inset-4 bg-gradient-to-r from-emergency-red/20 to-purple-500/20 blur-3xl -z-10" />
          </div>

          {/* Features List */}
          <div className="lg:order-2 order-1">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Your Emergency Response App
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
              Get instant help with our powerful mobile app features
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="group flex items-start space-x-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-emergency-red/10 dark:bg-emergency-red/20 rounded-xl flex items-center justify-center group-hover:bg-emergency-red/20 dark:group-hover:bg-emergency-red/30 transition-colors duration-300">
                      <feature.icon className="h-6 w-6 text-emergency-red" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* App Store Buttons */}
            <div className="mt-12 flex flex-wrap gap-4">
              <button className="flex items-center space-x-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-xl hover:opacity-90 transition-opacity">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.88-3.08.41-1.09-.47-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.41C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.78 1.18-.19 2.31-.89 3.51-.84 1.54.07 2.7.61 3.44 1.57-3.14 1.88-2.29 5.13.22 6.41-.65 1.29-1.43 2.58-2.25 4.05zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                <span>Download on App Store</span>
              </button>
              <button className="flex items-center space-x-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-xl hover:opacity-90 transition-opacity">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.5 3.59L20.5 12L3.5 20.41V3.59ZM3.5 1C2.67 1 2 1.67 2 2.5V21.5C2 22.33 2.67 23 3.5 23L22.5 14L3.5 1Z" />
                </svg>
                <span>Get it on Google Play</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppShowcase; 