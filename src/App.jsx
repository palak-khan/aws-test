import React, { useEffect, useState } from "react";

// 🔧 APNE CREDENTIALS YAHAN ADD KARIYE
const CLIENT_ID =
  "518674046484-qsf8du2g0fags7vvc8sppji2evrakbd5.apps.googleusercontent.com";
const API_KEY = "AIzaSyDZJKbaA7ceFQ6jRehaQXCABJG3xGa2MiA"; 
const SCOPES = "https://www.googleapis.com/auth/calendar.events";
const DISCOVERY_DOCS = [
  "https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest",
];

export default function GoogleCalendarApp() {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [gapiLoaded, setGapiLoaded] = useState(false);
  const [error, setError] = useState("");
  const [eventData, setEventData] = useState({
    title: "",
    description: "",
    start: "",
    end: "",
    location: "",
  });
  const [isCreating, setIsCreating] = useState(false);

  // Load GAPI and initialize
  useEffect(() => {
    const initializeGapi = () => {
      try {
        // Check if gapi is available
        if (!window.gapi) {
          setError(
            "Google API not loaded. Please check your internet connection."
          );
          setIsLoading(false);
          return;
        }

        window.gapi.load("client:auth2", {
          callback: () => {
            window.gapi.client
              .init({
                apiKey: API_KEY,
                clientId: CLIENT_ID,
                discoveryDocs: DISCOVERY_DOCS,
                scope: SCOPES,
              })
              .then(() => {
                const authInstance = window.gapi.auth2.getAuthInstance();
                setIsSignedIn(authInstance.isSignedIn.get());

                // Listen for sign-in state changes
                authInstance.isSignedIn.listen((isSignedIn) => {
                  setIsSignedIn(isSignedIn);
                });

                setGapiLoaded(true);
                setIsLoading(false);
                setError("");
              })
              .catch((err) => {
                console.error("GAPI initialization failed:", err);
                setError(
                  `Initialization failed: ${
                    err.details || err.error || "Unknown error"
                  }`
                );
                setIsLoading(false);
              });
          },
          onerror: () => {
            setError("Failed to load Google API client");
            setIsLoading(false);
          },
        });
      } catch (err) {
        console.error("Error initializing GAPI:", err);
        setError("Failed to initialize Google API");
        setIsLoading(false);
      }
    };

    // Load Google API script if not already loaded
    if (!window.gapi) {
      const script = document.createElement("script");
      script.src = "https://apis.google.com/js/api.js";
      script.onload = initializeGapi;
      script.onerror = () => {
        setError("Failed to load Google API script");
        setIsLoading(false);
      };
      document.head.appendChild(script);
    } else {
      initializeGapi();
    }
  }, []);

  // Sign in function
  const handleSignIn = async () => {
    if (!gapiLoaded) {
      setError("Google API not ready yet");
      return;
    }

    try {
      setError("");
      await window.gapi.auth2.getAuthInstance().signIn();
    } catch (err) {
      console.error("Sign in failed:", err);
      setError("Sign in failed. Please try again.");
    }
  };

  // Sign out function
  const handleSignOut = async () => {
    try {
      setError("");
      await window.gapi.auth2.getAuthInstance().signOut();
    } catch (err) {
      console.error("Sign out failed:", err);
      setError("Sign out failed. Please try again.");
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate form data
  const validateForm = () => {
    if (!eventData.title.trim()) {
      setError("Event title is required");
      return false;
    }
    if (!eventData.start) {
      setError("Start date and time is required");
      return false;
    }
    if (!eventData.end) {
      setError("End date and time is required");
      return false;
    }
    if (new Date(eventData.start) >= new Date(eventData.end)) {
      setError("End time must be after start time");
      return false;
    }
    return true;
  };

  // Create calendar event
  const createCalendarEvent = async () => {
    if (!validateForm()) return;

    setIsCreating(true);
    setError("");

    try {
      const event = {
        summary: eventData.title.trim(),
        description: eventData.description.trim(),
        location: eventData.location.trim(),
        start: {
          dateTime: eventData.start,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: eventData.end,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        reminders: {
          useDefault: true,
        },
      };

      const request = window.gapi.client.calendar.events.insert({
        calendarId: "primary",
        resource: event,
      });

      const response = await request;

      if (response.result) {
        alert(
          `✅ Event created successfully!\n\nEvent: ${eventData.title}\nEvent Link: ${response.result.htmlLink}`
        );

        // Reset form
        setEventData({
          title: "",
          description: "",
          start: "",
          end: "",
          location: "",
        });
      }
    } catch (err) {
      console.error("Event creation failed:", err);
      setError(
        `Failed to create event: ${
          err.result?.error?.message || "Unknown error"
        }`
      );
    } finally {
      setIsCreating(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Google Calendar API...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  📅 Google Calendar
                </h1>
                <p className="text-blue-100 mt-1">
                  Create events directly in your calendar
                </p>
              </div>
              {isSignedIn && (
                <button
                  onClick={handleSignOut}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors text-sm"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-red-500">⚠️</span>
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              </div>
            )}

            {/* Sign In Section */}
            {!isSignedIn ? (
              <div className="text-center py-8">
                <div className="mb-6">
                  <div className="text-6xl mb-4">🔐</div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    Sign in Required
                  </h2>
                  <p className="text-gray-600">
                    Please sign in with your Google account to create calendar
                    events
                  </p>
                </div>
                <button
                  onClick={handleSignIn}
                  disabled={!gapiLoaded}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center gap-2 mx-auto"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  {gapiLoaded ? "Sign in with Google" : "Loading..."}
                </button>
              </div>
            ) : (
              /* Event Creation Form */
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-green-600 font-medium">
                  <span>✅</span>
                  <span>Signed in successfully</span>
                </div>

                {/* Event Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={eventData.title}
                    onChange={handleInputChange}
                    placeholder="Enter event title"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    maxLength="100"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={eventData.description}
                    onChange={handleInputChange}
                    placeholder="Enter event description (optional)"
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
                    maxLength="500"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={eventData.location}
                    onChange={handleInputChange}
                    placeholder="Enter event location (optional)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    maxLength="100"
                  />
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="start"
                      value={eventData.start}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="end"
                      value={eventData.end}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Create Event Button */}
                <div className="pt-4">
                  <button
                    onClick={createCalendarEvent}
                    disabled={isCreating}
                    className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {isCreating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Creating Event...
                      </>
                    ) : (
                      <>
                        <span>📅</span>
                        Create Event
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            🛠️ Setup Instructions
          </h3>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">1.</span>
              <span>
                Replace{" "}
                <code className="bg-gray-100 px-2 py-1 rounded">CLIENT_ID</code>{" "}
                and{" "}
                <code className="bg-gray-100 px-2 py-1 rounded">API_KEY</code>{" "}
                with your Google API credentials
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">2.</span>
              <span>Enable Google Calendar API in Google Cloud Console</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">3.</span>
              <span>
                Configure OAuth consent screen and add authorized domains
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">4.</span>
              <span>Deploy to a hosting service (Vercel, Netlify, etc.)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
  