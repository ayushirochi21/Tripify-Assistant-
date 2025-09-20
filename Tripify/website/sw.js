/* Tripify-AI Service Worker for complete offline support */
const VERSION = 'v2';
const STATIC_CACHE = `tripify-static-${VERSION}`;
const TILE_CACHE = 'tripify-tiles-v1';
const CDN_CACHE = 'tripify-cdn-v1';
const FONTS_CACHE = 'tripify-fonts-v1';
const IMAGES_CACHE = 'tripify-images-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/map.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/assets/css/styles.css',
  '/assets/css/leaflet.css',
  '/assets/fonts/material-icons.css',
  '/assets/fonts/inter.css',
  '/assets/fonts/poppins.css',
  '/assets/js/main.js',
  '/assets/js/map.js',
  '/assets/js/leaflet.js',
  '/assets/js/auth.js',
  '/assets/js/config.js',
  '/assets/js/destination-search.js',
  '/assets/js/i18n.js',
  '/assets/js/image-classifier.js',
  '/assets/js/reviews.js',
  '/assets/js/tripcart.js',
  '/assets/js/city-recommendations.js',
  '/assets/images/placeholder.svg',
  '/assets/icons/icon.svg',
  '/about.html',
  '/trip-planner.html',
  '/voice-assistant.html',
  '/cultural-guide.html',
  '/destination-search.html',
  '/login.html',
  '/signup.html',
  '/simple-search.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((key) => {
      if (key !== STATIC_CACHE && key !== TILE_CACHE) {
        return caches.delete(key);
      }
    }))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // App shell navigation fallback when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return caches.match('/offline.html');
      })
    );
    return;
  }

  // Handle external API calls - return offline data
  if (url.hostname.includes('nominatim.openstreetmap.org') || 
      url.hostname.includes('router.project-osrm.org') ||
      url.hostname.includes('generativelanguage.googleapis.com')) {
    event.respondWith(offlineApiStrategy(request));
    return;
  }

  // Handle OSM tile caching (supports subdomains a|b|c)
  if (/^([abc]\.)?tile\.openstreetmap\.org$/i.test(url.host)) {
    event.respondWith(tileStrategy(request));
    return;
  }

  // Handle external images - return placeholder
  if (url.hostname.includes('images.unsplash.com') || 
      url.hostname.includes('unsplash.com')) {
    event.respondWith(
      caches.match('/assets/images/placeholder.svg').then(response => {
        if (response) return response;
        return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f0f0f0"/><text x="200" y="150" text-anchor="middle" font-family="Arial" font-size="14" fill="#999">Image Unavailable Offline</text></svg>', {
          headers: { 'Content-Type': 'image/svg+xml' }
        });
      })
    );
    return;
  }

  // Cache external CDN resources for offline use
  if (/^(unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/i.test(url.host)) {
    event.respondWith(cdnStrategy(request));
    return;
  }

  // For same-origin GET requests: cache-first for static assets
  if (request.method === 'GET' && url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((resp) => {
          const respClone = resp.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, respClone));
          return resp;
        }).catch(() => caches.match('/index.html'));
      })
    );
    return;
  }
});

async function tileStrategy(request) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(request, { ignoreVary: true, ignoreSearch: true });
  if (cached) return cached;
  try {
    const resp = await fetch(request, { mode: 'no-cors' });
    // Even if opaque, it will be stored and usable offline by the browser
    cache.put(request, resp.clone());
    return resp;
  } catch (e) {
    // If offline and not in cache
    return cached || Response.error();
  }
}

async function cdnStrategy(request) {
  const cache = await caches.open(CDN_CACHE);
  const cached = await cache.match(request);
  if (cached) {
    // Stale-while-revalidate
    fetch(request).then(resp => cache.put(request, resp.clone())).catch(()=>{});
    return cached;
  }
  try {
    const resp = await fetch(request, { mode: 'no-cors' });
    cache.put(request, resp.clone());
    return resp;
  } catch (e) {
    return cached || Response.error();
  }
}

async function offlineApiStrategy(request) {
  const url = new URL(request.url);
  
  // Handle geocoding requests
  if (url.hostname.includes('nominatim.openstreetmap.org')) {
    const query = url.searchParams.get('q') || '';
    const offlineResults = [
      {
        place_id: 1,
        display_name: `${query}, India`,
        lat: '28.6139',
        lon: '77.2090',
        type: 'city',
        importance: 0.8
      }
    ];
    
    return new Response(JSON.stringify(offlineResults), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  // Handle routing requests
  if (url.hostname.includes('router.project-osrm.org')) {
    const offlineRoute = {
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
    };
    
    return new Response(JSON.stringify(offlineRoute), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  // Handle AI API requests
  if (url.hostname.includes('generativelanguage.googleapis.com')) {
    const offlineResponse = {
      candidates: [{
        content: {
          parts: [{
            text: "I'm currently offline, but I can still help you with basic travel information. Please try again when you have an internet connection for full AI assistance."
          }]
        }
      }]
    };
    
    return new Response(JSON.stringify(offlineResponse), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  return new Response('{"error": "Offline mode - API not available"}', {
    status: 503,
    headers: { 'Content-Type': 'application/json' }
  });
}
