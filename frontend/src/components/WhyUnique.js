import React from 'react';
import {
  HeartIcon,
  UserIcon,
  BellAlertIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

const WhyUnique = () => {
  const uniqueFeatures = [
    {
      icon: HeartIcon,
      title: 'Medical History Integration',
      description: 'Automatically shares your complete medical history with emergency responders for better care.',
    },
    {
      icon: UserIcon,
      title: 'Works When Unconscious',
      description: 'Smart fall detection and automatic SOS triggers even if you cannot press the button.',
    },
    {
      icon: BellAlertIcon,
      title: 'Automatic Family Alerts',
      description: 'Instantly notifies your emergency contacts with your location and situation details.',
    },
    {
      icon: SparklesIcon,
      title: 'User-Friendly for All Ages',
      description: 'Simple, intuitive interface designed to be accessible for users of all ages.',
    },
  ];

  return (
    <section id="about" className="relative py-20 overflow-hidden">
      {/* Background gradient with glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-emergency-red/5 via-purple-500/5 to-blue-500/5 dark:from-emergency-red/10 dark:via-purple-500/10 dark:to-blue-500/10" />
      <div className="absolute inset-0 bg-gradient-to-br from-emergency-red/10 via-purple-500/10 to-blue-500/10 dark:from-emergency-red/20 dark:via-purple-500/20 dark:to-blue-500/20 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center mb-4">
            <SparklesIcon className="h-8 w-8 text-emergency-red" />
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white ml-3">
              What Makes MediSOS Unique?
            </h2>
          </div>
          <div className="w-24 h-1 bg-gradient-to-r from-emergency-red to-purple-500 mx-auto rounded-full" />
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {uniqueFeatures.map((feature, index) => (
            <div
              key={index}
              className="group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Glowing background effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-emergency-red/5 to-purple-500/5 dark:from-emergency-red/10 dark:to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Icon container */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-gradient-to-br from-emergency-red/20 to-purple-500/20 dark:from-emergency-red/30 dark:to-purple-500/30 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300" />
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

        {/* Decorative elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emergency-red/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>
    </section>
  );
};

export default WhyUnique; 