import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { UserIcon, PencilIcon, ClockIcon, HeartIcon, PhoneIcon, TagIcon } from '@heroicons/react/24/outline';

const Profile = () => {
  // State to hold the profile data for display and initial form values
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    bloodGroup: '',
    conditions: [],
    emergencyContact: ''
  });
  // State to manage the raw input for conditions textarea
  const [conditionsInput, setConditionsInput] = useState('');
  // UI state
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  // Loading state for fetching initial data
  const [isLoading, setIsLoading] = useState(true);

  // Define a fixed profile ID for now (replace with user UID in a real app)
  const currentUserProfileId = 'currentUserProfile';

  // Function to fetch profile data from Firestore
  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const profileRef = doc(db, "profiles", currentUserProfileId);
      const docSnap = await getDoc(profileRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfile({
          name: data.name || '',
          age: data.age || '',
          bloodGroup: data.bloodGroup || '',
          conditions: data.conditions || [],
          emergencyContact: data.emergencyContact || ''
        });
        // Set conditionsInput based on fetched data for editing
        setConditionsInput((data.conditions || []).join(', '));
      } else {
        console.log("No profile data found for this ID. Starting with empty form.");
        // Keep initial empty state if no data found
        setProfile({
          name: '',
          age: '',
          bloodGroup: '',
          conditions: [],
          emergencyContact: ''
        });
        setConditionsInput('');
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      setError("Failed to load profile data.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch profile data when the component mounts
  useEffect(() => {
    fetchProfile();
  }, []); // Empty dependency array means this effect runs once on mount

  // Update profile conditions state whenever conditionsInput changes
  useEffect(() => {
    setProfile(prev => ({
      ...prev,
      conditions: conditionsInput.split(',').map(item => item.trim()).filter(item => item)
    }));
  }, [conditionsInput]);

  // Function to handle changes in form inputs (except conditions textarea)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Function to handle profile form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    // Basic validation
    if (!profile.name || !profile.age || !profile.bloodGroup || !profile.emergencyContact || profile.conditions.length === 0) {
      setError("Please fill out all required fields, including at least one medical condition.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Reference to the user profile document using the fixed ID
      const profileRef = doc(db, "profiles", currentUserProfileId);

      // Prepare data to save
      const dataToSave = {
        name: profile.name,
        age: parseInt(profile.age, 10), // Ensure age is a number
        bloodGroup: profile.bloodGroup,
        conditions: profile.conditions, // conditions should be an array
        emergencyContact: profile.emergencyContact,
        lastUpdated: new Date()
      };

      // Save to Firestore (using setDoc with merge true to update or create)
      await setDoc(profileRef, dataToSave, { merge: true });

      console.log('Profile data saved successfully.');
      setSuccess(true);
      setIsEditing(false);
      // Re-fetch the profile data to update the displayed information
      fetchProfile();

    } catch (error) {
      console.error('Error saving profile:', error);
      setError('Failed to save profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading indicator while fetching data
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-gray-700 dark:text-gray-300">
        Loading profile...
      </div>
    );
  }

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Your Profile
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Manage your personal and medical information
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Profile Header */}
          <div className="relative h-32 bg-gradient-to-r from-emergency-red to-purple-500">
            <div className="absolute -bottom-16 left-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-white dark:bg-gray-800 p-1 shadow-lg">
                  <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <UserIcon className="w-16 h-16 text-gray-400 dark:text-gray-500" />
                  </div>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="absolute bottom-0 right-0 bg-emergency-red text-white p-2 rounded-full shadow-lg hover:bg-emergency-red-dark transition-colors"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-20 pb-8 px-8">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                  </div>
                )}
                
                {success && (
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                    Profile saved successfully!
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={profile.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emergency-red focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="age" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Age
                    </label>
                    <input
                      type="number"
                      name="age"
                      id="age"
                      value={profile.age}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emergency-red focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="bloodGroup" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Blood Group
                    </label>
                    <select
                      name="bloodGroup"
                      value={profile.bloodGroup}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                      required
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="emergencyContact" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Emergency Contact
                    </label>
                    <input
                      type="tel"
                      name="emergencyContact"
                      id="emergencyContact"
                      value={profile.emergencyContact}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emergency-red focus:border-transparent"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Medical Conditions</label>
                  <textarea
                    name="conditions"
                    value={conditionsInput} // Bind textarea value to conditionsInput state
                    onChange={(e) => setConditionsInput(e.target.value)} // Update conditionsInput state
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                    placeholder="Enter conditions separated by commas (e.g., Diabetes, Hypertension)"
                  />
                  {/* Display parsed conditions for visual feedback */}
                  {profile.conditions.length > 0 && (
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      Parsed Conditions: 
                      <span className="font-medium">{profile.conditions.join(', ')}</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`px-6 py-2 rounded-lg bg-emergency-red text-white hover:bg-emergency-red-dark transition-colors ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <UserIcon className="w-6 h-6 text-emergency-red mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Name</h3>
                      <p className="text-lg text-gray-900 dark:text-white">{profile.name || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <ClockIcon className="w-6 h-6 text-emergency-red mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Age</h3>
                      <p className="text-lg text-gray-900 dark:text-white">{profile.age || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <HeartIcon className="w-6 h-6 text-emergency-red mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Blood Group</h3>
                      <p className="text-lg text-gray-900 dark:text-white">{profile.bloodGroup || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <PhoneIcon className="w-6 h-6 text-emergency-red mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Emergency Contact</h3>
                      <p className="text-lg text-gray-900 dark:text-white">{profile.emergencyContact || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <TagIcon className="w-6 h-6 text-emergency-red mt-1" />
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Chronic Conditions</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {profile.conditions.map((condition, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-emergency-red/10 text-emergency-red rounded-full text-sm"
                          >
                            {condition}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile; 