import React from 'react';
import {
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
  ShieldCheckIcon,
  HeartIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

const Features = () => {
  const features = [
    {
      icon: PhoneIcon,
      title: 'One-Tap SOS Alert',
      description: 'Instantly connect with emergency services and nearby healthcare providers with a single tap.',
    },
    {
      icon: MapPinIcon,
      title: 'Real-time Location',
      description: 'Automatically share your precise location with emergency responders for faster assistance.',
    },
    {
      icon: ClockIcon,
      title: '24/7 Support',
      description: 'Round-the-clock emergency response system ensuring help is always available when you need it.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Secure & Private',
      description: 'Your data is encrypted and protected, maintaining your privacy while ensuring quick response.',
    },
    {
      icon: HeartIcon,
      title: 'Medical History',
      description: 'Share your medical history with responders to ensure appropriate and timely care.',
    },
    {
      icon: UserGroupIcon,
      title: 'Family Notifications',
      description: 'Automatically notify your emergency contacts when you trigger an SOS alert.',
    },
  ];

  return (
    <section id="features" className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Everything you need for emergency medical assistance, right at your fingertips
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emergency-red/5 hover:-translate-y-1"
            >
              {/* Glowing background effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-emergency-red/5 to-transparent dark:from-emergency-red/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Icon container */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-emergency-red/10 dark:bg-emergency-red/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300" />
                <div className="relative w-16 h-16 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-emergency-red/20 transition-all duration-300">
                  <feature.icon className="h-8 w-8 text-emergency-red" />
                </div>
              </div>

              {/* Content */}
              <div className="relative">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 group-hover:text-emergency-red transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Hover effect border */}
              <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-emergency-red/20 transition-colors duration-300" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features; 