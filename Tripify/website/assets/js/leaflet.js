/* Leaflet JavaScript - Local Simplified Version */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.L = {}));
})(this, (function (exports) { 'use strict';

  // Simplified Leaflet implementation for offline use
  const L = {
    version: '1.9.4',
    
    // Map class
    Map: function(container, options) {
      this._container = typeof container === 'string' ? document.getElementById(container) : container;
      this._container.innerHTML = '<div id="map" style="width: 100%; height: 100%;"></div>';
      this._mapDiv = this._container.querySelector('#map');
      this._center = options?.center || [20, 0];
      this._zoom = options?.zoom || 2;
      this._layers = [];
      
      this._init();
    },
    
    _init: function() {
      this._mapDiv.style.background = '#ddd';
      this._mapDiv.innerHTML = '<div style="text-align: center; padding: 50px; color: #666;">Map View<br><small>Offline Mode - Limited functionality</small></div>';
    },
    
    setView: function(center, zoom) {
      this._center = center;
      this._zoom = zoom;
      return this;
    },
    
    addLayer: function(layer) {
      this._layers.push(layer);
      return this;
    },
    
    removeLayer: function(layer) {
      const index = this._layers.indexOf(layer);
      if (index > -1) {
        this._layers.splice(index, 1);
      }
      return this;
    },
    
    on: function(event, handler) {
      // Simplified event handling
      return this;
    },
    
    off: function(event, handler) {
      return this;
    },
    
    // TileLayer class
    TileLayer: function(url, options) {
      this._url = url;
      this._options = options || {};
      this._map = null;
    },
    
    addTo: function(map) {
      this._map = map;
      map.addLayer(this);
      return this;
    },
    
    // Marker class
    Marker: function(latlng, options) {
      this._latlng = latlng;
      this._options = options || {};
      this._map = null;
    },
    
    bindPopup: function(content) {
      this._popup = content;
      return this;
    },
    
    openPopup: function() {
      if (this._popup) {
        alert('Popup: ' + this._popup);
      }
      return this;
    },
    
    // LatLng class
    latLng: function(lat, lng) {
      if (Array.isArray(lat)) {
        return { lat: lat[0], lng: lat[1] };
      }
      return { lat: lat, lng: lng };
    },
    
    // Control classes
    control: {
      zoom: function(options) {
        return {
          addTo: function(map) {
            const zoomControl = document.createElement('div');
            zoomControl.style.cssText = 'position: absolute; top: 10px; right: 10px; background: white; border: 1px solid #ccc; padding: 5px;';
            zoomControl.innerHTML = '<button onclick="alert(\'Zoom In\')">+</button><br><button onclick="alert(\'Zoom Out\')">-</button>';
            map._container.appendChild(zoomControl);
            return this;
          }
        };
      }
    },
    
    // Utility functions
    extend: function(dest, src) {
      for (const prop in src) {
        dest[prop] = src[prop];
      }
      return dest;
    },
    
    bind: function(fn, obj) {
      return function() {
        return fn.apply(obj, arguments);
      };
    },
    
    stamp: function(obj) {
      obj._leaflet_id = obj._leaflet_id || ++L.Util._lastId;
      return obj._leaflet_id;
    },
    
    // Event handling
    Evented: function() {
      this._events = {};
    },
    
    // Util object
    Util: {
      _lastId: 0,
      extend: L.extend,
      bind: L.bind,
      stamp: L.stamp
    }
  };
  
  // Add Evented methods to Map
  L.Map.prototype = Object.assign(L.Map.prototype, {
    on: function(type, fn, context) {
      this._events = this._events || {};
      this._events[type] = this._events[type] || [];
      this._events[type].push({ fn: fn, context: context });
      return this;
    },
    
    off: function(type, fn, context) {
      if (!this._events) return this;
      if (!this._events[type]) return this;
      
      this._events[type] = this._events[type].filter(function(listener) {
        return !(listener.fn === fn && listener.context === context);
      });
      return this;
    },
    
    fire: function(type, data) {
      if (!this._events) return this;
      if (!this._events[type]) return this;
      
      this._events[type].forEach(function(listener) {
        listener.fn.call(listener.context, data);
      });
      return this;
    }
  });
  
  // Add Evented methods to Marker
  L.Marker.prototype = Object.assign(L.Marker.prototype, {
    on: function(type, fn, context) {
      this._events = this._events || {};
      this._events[type] = this._events[type] || [];
      this._events[type].push({ fn: fn, context: context });
      return this;
    },
    
    off: function(type, fn, context) {
      if (!this._events) return this;
      if (!this._events[type]) return this;
      
      this._events[type] = this._events[type].filter(function(listener) {
        return !(listener.fn === fn && listener.context === context);
      });
      return this;
    },
    
    fire: function(type, data) {
      if (!this._events) return this;
      if (!this._events[type]) return this;
      
      this._events[type].forEach(function(listener) {
        listener.fn.call(listener.context, data);
      });
      return this;
    }
  });
  
  exports.L = L;
}));
