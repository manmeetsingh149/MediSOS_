import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartIcon, ArrowLeftIcon, FireIcon, CakeIcon, ClockIcon, SunIcon } from '@heroicons/react/24/outline';

const LifestyleRecommendation = () => {
  const [disease, setDisease] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5001/api/lifestyle-recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ disease }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get recommendations');
      }

      // Parse recommendations into sections
      const sections = parseRecommendations(data.recommendations);
      setRecommendations(sections);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const parseRecommendations = (text) => {
    const sections = {
      diet: [],
      exercise: [],
      lifestyle: [],
      other: []
    };

    const lines = text.split('\n').filter(line => line.trim());
    
    let currentSection = 'other';
    
    lines.forEach(line => {
      // Clean up markdown and formatting before processing the line
      let cleanedLine = line
        .replace(/####/g, '') // Remove #### headers
        .replace(/\*\*/g, '') // Remove ** bold markers
        .replace(/\*/g, '')   // Remove * italic markers
        .replace(/#/g, '')    // Remove any remaining # headers
        .replace(/^\d+\.\s*/g, '') // Remove numbered lists (1., 2., etc.)
        .replace(/^-\s*/g, '') // Remove bullet points (- )
        .replace(/^•\s*/g, '') // Remove bullet points (• )
        .replace(/^→\s*/g, '') // Remove arrow points (→ )
        .replace(/^▶\s*/g, '') // Remove triangle points (▶ )
        .replace(/^\s*[-–—]\s*/g, '') // Remove various dash types
        .replace(/^\s*[•◦‣⁃]\s*/g, '') // Remove various bullet types
        .replace(/^\s*[a-z]\)\s*/gi, '') // Remove lettered lists (a), b), etc.)
        .replace(/^\s*[ivx]+\)\s*/gi, '') // Remove roman numeral lists
        .replace(/^\s*[A-Z]\.\s*/g, '') // Remove capital letter lists (A., B., etc.)
        .replace(/^\s*\(\d+\)\s*/g, '') // Remove parenthesized numbers ((1), (2), etc.)
        .replace(/^\s*\[\d+\]\s*/g, '') // Remove bracketed numbers [1], [2], etc.
        .replace(/^\s*[●○▪▫]\s*/g, '') // Remove various bullet symbols
        .trim();              // Trim any remaining whitespace

      const lowerLine = cleanedLine.toLowerCase();
      
      if (lowerLine.includes('diet') || lowerLine.includes('food') || lowerLine.includes('nutrition') || lowerLine.includes('eat')) {
        currentSection = 'diet';
      } else if (lowerLine.includes('exercise') || lowerLine.includes('physical activity') || lowerLine.includes('workout')) {
        currentSection = 'exercise';
      } else if (lowerLine.includes('lifestyle') || lowerLine.includes('sleep') || lowerLine.includes('stress')) {
        currentSection = 'lifestyle';
      }
      
      // Only add non-empty lines that are not just section headers
      if (cleanedLine && 
          !lowerLine.includes('diet and nutrition') && 
          !lowerLine.includes('exercise and physical activity') && 
          !lowerLine.includes('stress management') && 
          !lowerLine.includes('sleep habits') && 
          !lowerLine.includes('daily routines') && 
          !lowerLine.includes('warning signs') &&
          !lowerLine.includes('here are detailed') &&
          !lowerLine.includes('lifestyle recommendations for')) {
        sections[currentSection].push(cleanedLine);
      }
    });

    return sections;
  };

  const getSectionIcon = (section) => {
    switch (section) {
      case 'diet':
        return <CakeIcon className="h-6 w-6 text-emergency-red" />;
      case 'exercise':
        return <FireIcon className="h-6 w-6 text-emergency-red" />;
      case 'lifestyle':
        return <SunIcon className="h-6 w-6 text-emergency-red" />;
      default:
        return <ClockIcon className="h-6 w-6 text-emergency-red" />;
    }
  };

  const getSectionTitle = (section) => {
    switch (section) {
      case 'diet':
        return 'Diet & Nutrition';
      case 'exercise':
        return 'Exercise & Physical Activity';
      case 'lifestyle':
        return 'Lifestyle & Daily Habits';
      default:
        return 'Additional Recommendations';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 dark:text-gray-300 hover:text-emergency-red dark:hover:text-emergency-red mb-8 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Home
        </button>

        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden">
          <div className="p-8">
            <div className="flex items-center mb-8">
              <div className="bg-emergency-red/10 p-3 rounded-full mr-4">
                <HeartIcon className="h-8 w-8 text-emergency-red" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Lifestyle Recommendations</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="disease" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Enter your condition or disease
                </label>
                <input
                  type="text"
                  id="disease"
                  value={disease}
                  onChange={(e) => setDisease(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emergency-red focus:border-transparent transition-colors"
                  placeholder="e.g., Diabetes, Hypertension, etc."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-6 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-emergency-red hover:bg-emergency-red-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emergency-red disabled:opacity-50 transition-colors"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Getting Recommendations...
                  </>
                ) : (
                  'Get Recommendations'
                )}
              </button>
            </form>

            {error && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            {recommendations && (
              <div className="mt-8 space-y-8">
                {Object.entries(recommendations).map(([section, items]) => (
                  Array.isArray(items) && items.length > 0 && (
                    <div key={section} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                      <div className="flex items-center mb-4">
                        <div className="bg-emergency-red/10 p-2 rounded-lg mr-3">
                          {getSectionIcon(section)}
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {getSectionTitle(section)}
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {items.map((item, index) => (
                          <div
                            key={index}
                            className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow"
                          >
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                              {item}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LifestyleRecommendation; 