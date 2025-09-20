// Tripify-AI Map Page Logic
(function() {
  let map, markersLayer, routeLayer, currentPosMarker;
  let selectedDest = null;
  let navigationActive = false;
  let navigationMuted = false;
  let navigationWatchId = null;
  let navigationState = {
    route: null,
    steps: [],
    stepIndex: 0,
    polyline: null,
    tracking: true
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    if (!window.L) {
      console.error('Leaflet not loaded');
      return;
    }
    initMap();
    bindUI();
  }

  function initMap() {
    map = L.map('map');

    // Check if we're offline and use fallback
    if (navigator.onLine === false) {
      // Offline mode - show message instead of tiles
      const offlineDiv = document.createElement('div');
      offlineDiv.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);';
      offlineDiv.innerHTML = '<h3>🗺️ Offline Map Mode</h3><p>Map tiles are not available offline.<br>Basic navigation features are limited.</p>';
      document.getElementById('map').appendChild(offlineDiv);
    } else {
      const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);
    }

    // Fit to India by default
    map.setView([22.9734, 78.6569], 5);

    markersLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);

    // Geolocate control
    const geoBtn = L.control({ position: 'topleft' });
    geoBtn.onAdd = function() {
      const div = L.DomUtil.create('div', 'leaflet-control-geolocate');
      div.title = 'Locate me';
      div.innerHTML = '<span class="material-icons" style="vertical-align:middle">my_location</span>';
      L.DomEvent.disableClickPropagation(div);
      div.addEventListener('click', locateMe);
      return div;
    };
    geoBtn.addTo(map);

    // Cache tiles as user pans/zooms (handled by service worker).
  }

  function bindUI() {
    const input = document.getElementById('searchInput');
    const btn = document.getElementById('searchBtn');
    const prefetchBtn = document.getElementById('prefetchBtn');
    const startBtn = document.getElementById('navStartBtn');
    const stopBtn = document.getElementById('navStopBtn');
    const muteBtn = document.getElementById('navMuteBtn');
    const recenterBtn = document.getElementById('recenterBtn');

    if (btn) btn.addEventListener('click', () => searchPlace(input.value.trim()));
    if (input) input.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchPlace(input.value.trim()); });
    if (prefetchBtn) prefetchBtn.addEventListener('click', prefetchVisibleTiles);

    if (startBtn) startBtn.addEventListener('click', startNavigation);
    if (stopBtn) stopBtn.addEventListener('click', stopNavigation);
    if (muteBtn) muteBtn.addEventListener('click', toggleMute);
    if (recenterBtn) recenterBtn.addEventListener('click', () => {
      navigationState.tracking = true;
      if (currentPosMarker) {
        const p = currentPosMarker.getLatLng();
        map.setView([p.lat, p.lng], Math.max(map.getZoom(), 16));
      }
    });
  }

  async function locateMe() {
    if (!navigator.geolocation) {
      notify('Geolocation not supported', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const latlng = [latitude, longitude];
      map.setView(latlng, Math.max(map.getZoom(), 14));
      if (currentPosMarker) currentPosMarker.remove();
      currentPosMarker = L.marker(latlng, { title: 'You are here' }).addTo(map);
      const startBtn = document.getElementById('navStartBtn');
      if (startBtn && selectedDest) startBtn.disabled = false;
      if (selectedDest) drawRoute(latlng, [selectedDest.lat, selectedDest.lon]);
    }, (err) => {
      notify('Unable to get location: ' + err.message, 'error');
    }, { enableHighAccuracy: true, timeout: 8000 });
  }

  async function searchPlace(query) {
    const resultsBox = document.getElementById('results');
    if (!query) {
      resultsBox.style.display = 'none';
      resultsBox.innerHTML = '';
      return;
    }
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=8`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      const data = await res.json();
      renderResults(data);
    } catch (e) {
      console.error(e);
      notify('Search failed. Check connection.', 'error');
    }
  }

  function renderResults(data) {
    const resultsBox = document.getElementById('results');
    resultsBox.innerHTML = '';
    if (!data || !data.length) {
      resultsBox.style.display = 'none';
      notify('No results found', 'error');
      return;
    }
    resultsBox.style.display = 'block';
    data.forEach((item) => {
      const div = document.createElement('div');
      div.className = 'item';
      div.textContent = item.display_name;
      div.addEventListener('click', () => selectResult(item));
      resultsBox.appendChild(div);
    });
  }

  function selectResult(item) {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    selectedDest = { lat, lon, name: item.display_name };
    const resultsBox = document.getElementById('results');
    resultsBox.style.display = 'none';
    resultsBox.innerHTML = '';

    markersLayer.clearLayers();
    const marker = L.marker([lat, lon]).addTo(markersLayer);
    marker.bindPopup(`<strong>Destination</strong><br>${escapeHtml(item.display_name)}<br><button id="routeBtn" class="btn" style="margin-top:6px; padding:6px 10px; font-size:0.9rem;">Route</button>`).openPopup();

    map.setView([lat, lon], 15);

    setTimeout(() => {
      const routeBtn = document.getElementById('routeBtn');
      if (routeBtn) routeBtn.addEventListener('click', () => {
        if (currentPosMarker) {
          const start = currentPosMarker.getLatLng();
          drawRoute([start.lat, start.lng], [lat, lon]);
        } else {
          locateMe();
        }
      });
      const startBtn = document.getElementById('navStartBtn');
      if (startBtn && currentPosMarker) startBtn.disabled = false;
    }, 100);
  }

  async function drawRoute(start, end) {
    try {
      routeLayer.clearLayers();
      // OSRM public demo server (no key). Subject to rate limits.
      const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson&steps=true`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.routes && data.routes[0]) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map(c => [c[1], c[0]]);
        const line = L.polyline(coords, { color: '#FF6B35', weight: 5, opacity: 0.8 }).addTo(routeLayer);
        map.fitBounds(line.getBounds(), { padding: [30, 30] });
        const km = (route.distance / 1000).toFixed(1);
        const min = Math.round(route.duration / 60);
        notify(`Route: ${km} km, ~${min} min`);

        // Prepare steps for navigation
        const legs = route.legs || [];
        const steps = [];
        legs.forEach(leg => {
          (leg.steps || []).forEach(step => {
            steps.push({
              name: step.name,
              distance: step.distance,
              duration: step.duration,
              maneuver: step.maneuver,
              geometry: step.geometry
            });
          });
        });
        navigationState.route = route;
        navigationState.steps = steps;
        navigationState.stepIndex = 0;
        navigationState.polyline = line;

        // Enable navigation controls
        const startBtn = document.getElementById('navStartBtn');
        const stopBtn = document.getElementById('navStopBtn');
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = false;
      } else {
        notify('No route found', 'error');
      }
    } catch (e) {
      console.error(e);
      notify('Routing failed. Check connection.', 'error');
    }
  }

  async function prefetchVisibleTiles() {
    if (!('caches' in window)) {
      notify('Prefetch not supported in this browser', 'error');
      return;
    }
    const bounds = map.getBounds();
    const minZoom = Math.max(8, Math.floor(map.getZoom()) - 1);
    const maxZoom = Math.min(16, Math.floor(map.getZoom()) + 1);
    const cache = await caches.open('tripify-tiles-v1');

    let count = 0;
    for (let z = minZoom; z <= maxZoom; z++) {
      const { xMin, xMax, yMin, yMax } = tileRangeForBounds(bounds, z);
      for (let x = xMin; x <= xMax; x++) {
        for (let y = yMin; y <= yMax; y++) {
          const sub = ['a','b','c'][(x + y) % 3];
          const url = `https://${sub}.tile.openstreetmap.org/${z}/${x}/${y}.png`;
          try {
            // Request via SW; no-cors to allow caching OSM tiles
            await cache.add(new Request(url, { mode: 'no-cors' }));
            count++;
            if (count % 50 === 0) {
              notify(`Prefetched ${count} tiles...`);
            }
          } catch (e) {
            // ignore failed tiles
          }
        }
      }
    }
    notify(`Prefetch complete: ${count} tiles cached`);
  }

  function tileRangeForBounds(bounds, z) {
    const nw = bounds.getNorthWest();
    const se = bounds.getSouthEast();
    const nwXY = latLonToTile(nw.lat, nw.lng, z);
    const seXY = latLonToTile(se.lat, se.lng, z);
    return {
      xMin: Math.min(nwXY.x, seXY.x),
      xMax: Math.max(nwXY.x, seXY.x),
      yMin: Math.min(nwXY.y, seXY.y),
      yMax: Math.max(nwXY.y, seXY.y)
    };
  }

  function latLonToTile(lat, lon, z) {
    const latRad = lat * Math.PI / 180;
    const n = Math.pow(2, z);
    const x = Math.floor((lon + 180) / 360 * n);
    const y = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n);
    return { x, y };
  }

  function notify(msg, type) {
    if (window.tripifyApp && typeof window.tripifyApp.showNotification === 'function') {
      window.tripifyApp.showNotification(msg, type);
    } else {
      console.log('[Notify]', type || 'info', msg);
    }
  }

  function speak(text) {
    if (navigationMuted) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 1.0;
      speechSynthesis.speak(utterance);
    } catch (e) {
      // ignore
    }
  }

  function startNavigation() {
    if (!navigationState.route || !selectedDest) {
      notify('Set a destination and route first', 'error');
      return;
    }
    if (!navigator.geolocation) {
      notify('Geolocation not supported', 'error');
      return;
    }
    navigationActive = true;
    navigationState.tracking = true;
    const stopBtn = document.getElementById('navStopBtn');
    const startBtn = document.getElementById('navStartBtn');
    if (stopBtn) stopBtn.disabled = false;
    if (startBtn) startBtn.disabled = true;

    speak('Starting navigation.');
    announceCurrentStep();

    navigationWatchId = navigator.geolocation.watchPosition(onNavPosition, (err) => {
      notify('GPS error: ' + err.message, 'error');
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 });
  }

  function stopNavigation() {
    navigationActive = false;
    if (navigationWatchId !== null) {
      navigator.geolocation.clearWatch(navigationWatchId);
      navigationWatchId = null;
    }
    const startBtn = document.getElementById('navStartBtn');
    const stopBtn = document.getElementById('navStopBtn');
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
    speak('Navigation stopped.');
  }

  function toggleMute() {
    navigationMuted = !navigationMuted;
    const muteBtn = document.getElementById('navMuteBtn');
    if (muteBtn) {
      muteBtn.innerHTML = navigationMuted
        ? '<span class="material-icons">volume_off</span> Muted'
        : '<span class="material-icons">volume_up</span> Voice';
    }
    if (!navigationMuted) speak('Voice guidance on.');
  }

  function onNavPosition(pos) {
    const { latitude, longitude } = pos.coords;
    const latlng = [latitude, longitude];
    if (currentPosMarker) currentPosMarker.setLatLng(latlng);
    else currentPosMarker = L.marker(latlng, { title: 'You are here' }).addTo(map);

    if (navigationState.tracking) {
      map.setView(latlng, Math.max(map.getZoom(), 16));
    }

    if (!navigationActive || !navigationState.steps.length) return;

    const step = navigationState.steps[navigationState.stepIndex];
    const target = [step.maneuver.location[1], step.maneuver.location[0]];
    const dist = haversine(latlng, target);

    // Announce at thresholds: 300m, 100m, and immediate
    if (dist < 40) {
      speakInstruction(step, 'Now');
      navigationState.stepIndex = Math.min(navigationState.stepIndex + 1, navigationState.steps.length - 1);
      if (navigationState.stepIndex === navigationState.steps.length - 1) {
        // nearing destination
        const destDist = haversine(latlng, [selectedDest.lat, selectedDest.lon]);
        if (destDist < 30) {
          speak('You have arrived at your destination.');
          stopNavigation();
        }
      } else {
        announceCurrentStep();
      }
    } else if (dist < 120 && !step._announced100) {
      step._announced100 = true;
      speakInstruction(step, 'In 100 meters');
    } else if (dist < 320 && !step._announced300) {
      step._announced300 = true;
      speakInstruction(step, 'In 300 meters');
    }
  }

  function announceCurrentStep() {
    const step = navigationState.steps[navigationState.stepIndex];
    if (!step) return;
    speakInstruction(step, 'Proceed');
  }

  function speakInstruction(step, prefix) {
    const action = step.maneuver.type || 'continue';
    const modifier = step.maneuver.modifier || '';
    const road = step.name ? ` onto ${step.name}` : '';
    const actionText = verbalizeAction(action, modifier);
    speak(`${prefix}, ${actionText}${road}.`);
  }

  function verbalizeAction(type, modifier) {
    const turn = modifier ? modifier.replace('_', ' ') : '';
    switch (type) {
      case 'depart': return 'start';
      case 'arrive': return 'arrive at your destination';
      case 'turn': return `turn ${turn}`;
      case 'roundabout': return 'enter the roundabout';
      case 'merge': return 'merge';
      case 'on ramp': return 'take the ramp';
      case 'off ramp': return 'take the exit';
      case 'fork': return `keep ${turn}`;
      case 'continue': return 'continue straight';
      default: return type;
    }
  }

  function haversine(a, b) {
    const toRad = (x) => x * Math.PI / 180;
    const R = 6371000; // meters
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const lat1 = toRad(a[0]);
    const lat2 = toRad(b[0]);
    const sinDLat = Math.sin(dLat/2), sinDLon = Math.sin(dLon/2);
    const c = 2 * Math.asin(Math.sqrt(sinDLat*sinDLat + Math.cos(lat1)*Math.cos(lat2)*sinDLon*sinDLon));
    return R * c;
  }

  function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(text).replace(/[&<>"']/g, (m) => map[m]);
  }
})();
