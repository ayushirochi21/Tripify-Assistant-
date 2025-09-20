// Offline Data for Tripify-AI
// This file contains fallback data for when external APIs are not available

window.OfflineData = {
  // Offline geocoding data
  geocoding: {
    'delhi': {
      place_id: 1,
      display_name: 'Delhi, India',
      lat: '28.6139',
      lon: '77.2090',
      type: 'city',
      importance: 0.9
    },
    'mumbai': {
      place_id: 2,
      display_name: 'Mumbai, India',
      lat: '19.0760',
      lon: '72.8777',
      type: 'city',
      importance: 0.9
    },
    'goa': {
      place_id: 3,
      display_name: 'Goa, India',
      lat: '15.2993',
      lon: '74.1240',
      type: 'state',
      importance: 0.8
    },
    'jaipur': {
      place_id: 4,
      display_name: 'Jaipur, India',
      lat: '26.9124',
      lon: '75.7873',
      type: 'city',
      importance: 0.8
    },
    'kerala': {
      place_id: 5,
      display_name: 'Kerala, India',
      lat: '10.8505',
      lon: '76.2711',
      type: 'state',
      importance: 0.8
    }
  },

  // Offline routing data
  routing: {
    default: {
      routes: [{
        geometry: {
          type: 'LineString',
          coordinates: [[77.2090, 28.6139], [77.2295, 28.6129]]
        },
        duration: 1800,
        distance: 5000
      }],
      waypoints: [
        { location: [77.2090, 28.6139] },
        { location: [77.2295, 28.6129] }
      ]
    }
  },

  // Offline AI responses
  ai: {
    offline: "I'm currently offline, but I can still help you with basic travel information. Please try again when you have an internet connection for full AI assistance.",
    greetings: [
      "Namaste! Welcome to Tripify-AI offline mode.",
      "Hello! I'm here to help with your travel plans.",
      "Welcome! Let me assist you with your Bharat journey."
    ],
    suggestions: [
      "Try searching for popular destinations like Delhi, Mumbai, or Goa.",
      "Check out our cultural guide for local insights.",
      "Use the voice assistant for hands-free navigation."
    ]
  },

  // Offline map tiles fallback
  mapTiles: {
    offline: true,
    message: "Map tiles are not available offline. Basic navigation features are limited."
  },

  // Offline images
  images: {
    placeholder: 'assets/images/placeholder.svg',
    fallback: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiB2aWV3Qm94PSIwIDAgNDAwIDMwMCI+CiAgPHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9IiNmMGYwZjAiLz4KICA8cmVjdCB4PSI1MCIgeT0iNTAiIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZTBlMGUwIiBzdHJva2U9IiNjY2MiIHN0cm9rZS13aWR0aD0iMiIvPgogIDxjaXJjbGUgY3g9IjIwMCIgY3k9IjE1MCIgcj0iMzAiIGZpbGw9IiNjY2MiLz4KICA8dGV4dCB4PSIyMDAiIHk9IjE2MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEyIiBmaWxsPSIjOTk5Ij5JbWFnZSBVbmF2YWlsYWJsZTwvdGV4dD4KICA8dGV4dCB4PSIyMDAiIHk9IjE4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEwIiBmaWxsPSIjYmJiIj5PZmZsaW5lIE1vZGU8L3RleHQ+Cjwvc3ZnPg=='
  }
};

// Helper function to get offline geocoding data
window.OfflineData.getGeocodingData = function(query) {
  const normalizedQuery = query.toLowerCase().trim();
  const data = this.geocoding[normalizedQuery];
  
  if (data) {
    return [data];
  }
  
  // Return a generic result for unknown queries
  return [{
    place_id: 999,
    display_name: `${query}, India`,
    lat: '28.6139',
    lon: '77.2090',
    type: 'city',
    importance: 0.5
  }];
};

// Helper function to get offline routing data
window.OfflineData.getRoutingData = function(start, end) {
  return this.routing.default;
};

// Helper function to get offline AI response
window.OfflineData.getAIResponse = function(query) {
  return {
    candidates: [{
      content: {
        parts: [{
          text: this.ai.offline
        }]
      }
    }]
  };
};
