import React from 'react';
import {
  PhoneIcon,
  MapPinIcon,
  BellAlertIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      icon: PhoneIcon,
      title: 'Tap SOS',
      description: 'Press the emergency button to instantly alert nearby healthcare providers.',
    },
    {
      number: '02',
      icon: MapPinIcon,
      title: 'Share Information',
      description: 'Your location and medical history are automatically shared with responders.',
    },
    {
      number: '03',
      icon: BellAlertIcon,
      title: 'Notifications Sent',
      description: 'Nearest hospitals and your emergency contacts are immediately notified.',
    },
    {
      number: '04',
      icon: ClockIcon,
      title: 'Help Arrives',
      description: 'Emergency responders are dispatched with real-time ETA updates.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white dark:bg-gray-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Get emergency help in three simple steps
          </p>
        </div>

        {/* Steps Container */}
        <div className="relative">
          {/* Connecting Line - Desktop */}
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-emergency-red/20 dark:bg-emergency-red/30 -translate-y-1/2" />

          {/* Steps Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-4">
            {steps.map((step, index) => (
              <div
                key={index}
                className="relative group"
              >
                {/* Step Card */}
                <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  {/* Number Circle */}
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-emergency-red/10 dark:bg-emergency-red/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300" />
                    <div className="relative w-16 h-16 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-emergency-red/20 transition-all duration-300 border-2 border-emergency-red/20">
                      <span className="text-xl font-bold text-emergency-red">
                        {step.number}
                      </span>
                    </div>
                  </div>

                  {/* Icon */}
                  <div className="mb-4">
                    <step.icon className="h-8 w-8 text-emergency-red" />
                  </div>

                  {/* Content */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      {step.description}
                    </p>
                  </div>

                  {/* Connecting Line - Mobile */}
                  {index < steps.length - 1 && (
                    <div className="lg:hidden absolute bottom-0 left-1/2 w-0.5 h-8 bg-emergency-red/20 dark:bg-emergency-red/30 -translate-x-1/2 translate-y-full" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center space-x-2 bg-emergency-red/10 dark:bg-emergency-red/20 rounded-full px-4 py-2">
            <ClockIcon className="h-5 w-5 text-emergency-red" />
            <span className="text-emergency-red font-medium">
              Average response time: under 2 minutes
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks; 