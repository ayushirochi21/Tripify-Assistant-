// Destination Search JavaScript
class DestinationSearch {
    constructor() {
        this.map = null;
        this.currentDestination = null;
        this.userLocation = null;
        this.destinations = this.initDestinationData();
        this.comments = this.initCommentsData();
        this.news = this.initNewsData();
        this.quickRecommendations = this.initQuickRecommendations();
        this.cityRecommendations = new window.CityRecommendations();
        this.init();
    }

    init() {
        // Initialize search functionality
        document.getElementById('destinationSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchDestination();
            }
        });
        
        // Initialize user location
        this.getUserLocation();
        
        // Add search suggestions
        this.initSearchSuggestions();
    }

    initDestinationData() {
        return {
            'Delhi': {
                name: 'Delhi',
                state: 'National Capital Territory',
                description: 'Delhi, India\'s capital territory, is a massive metropolitan area in the country\'s north. It includes the capital New Delhi, a planned city created by the British, and Old Delhi, a Mughal-era walled city.',
                safety: { score: 7.5, level: 'medium', desc: 'Generally Safe with Precautions' },
                coordinates: [28.6139, 77.2090],
                weather: { temp: '32°C', desc: 'Sunny', humidity: '65%' },
                bestTime: 'October to March (winter months) for pleasant weather',
                facts: [
                    'Population: 32+ million',
                    'Languages: Hindi, English, Punjabi',
                    'Currency: Indian Rupee (₹)',
                    'Time Zone: IST (UTC+5:30)'
                ],
                attractions: [
                    { name: 'Red Fort', rating: 4.5, type: 'Historical', desc: 'UNESCO World Heritage Mughal fortress' },
                    { name: 'India Gate', rating: 4.3, type: 'Monument', desc: 'War memorial and iconic landmark' },
                    { name: 'Qutub Minar', rating: 4.4, type: 'Historical', desc: 'Tallest brick minaret in the world' },
                    { name: 'Lotus Temple', rating: 4.6, type: 'Religious', desc: 'Baháʼí House of Worship' }
                ]
            },
            'Mumbai': {
                name: 'Mumbai',
                state: 'Maharashtra',
                description: 'Mumbai is the financial capital of India and the most populous city. Known as the city of dreams, it\'s home to Bollywood and India\'s largest stock exchanges.',
                safety: { score: 8.0, level: 'high', desc: 'Safe for Tourists' },
                coordinates: [19.0760, 72.8777],
                weather: { temp: '29°C', desc: 'Humid', humidity: '78%' },
                bestTime: 'November to February for cooler weather',
                facts: [
                    'Population: 20+ million',
                    'Languages: Marathi, Hindi, English',
                    'Known as: Financial Capital of India',
                    'Famous for: Bollywood, Street Food'
                ],
                attractions: [
                    { name: 'Gateway of India', rating: 4.2, type: 'Monument', desc: 'Iconic arch monument overlooking Arabian Sea' },
                    { name: 'Marine Drive', rating: 4.4, type: 'Scenic', desc: 'Beautiful seafront promenade' },
                    { name: 'Elephanta Caves', rating: 4.3, type: 'Historical', desc: 'Ancient rock-cut caves with sculptures' },
                    { name: 'Chhatrapati Shivaji Terminus', rating: 4.1, type: 'Architecture', desc: 'UNESCO World Heritage railway station' }
                ]
            },
            'Goa': {
                name: 'Goa',
                state: 'Goa',
                description: 'Goa is a state in western India with coastlines stretching along the Arabian Sea. Its long history as a Portuguese colony prior to 1961 is evident in its preserved 17th-century churches.',
                safety: { score: 9.0, level: 'high', desc: 'Very Safe for Tourists' },
                coordinates: [15.2993, 74.1240],
                weather: { temp: '28°C', desc: 'Partly Cloudy', humidity: '72%' },
                bestTime: 'November to March for beach activities',
                facts: [
                    'Population: 1.5+ million',
                    'Languages: Konkani, Hindi, English',
                    'Known for: Beaches, Portuguese Heritage',
                    'Coastline: 160 km of pristine beaches'
                ],
                attractions: [
                    { name: 'Baga Beach', rating: 4.3, type: 'Beach', desc: 'Popular beach with water sports and nightlife' },
                    { name: 'Basilica of Bom Jesus', rating: 4.5, type: 'Religious', desc: 'UNESCO World Heritage church' },
                    { name: 'Dudhsagar Falls', rating: 4.6, type: 'Nature', desc: 'Spectacular four-tiered waterfall' },
                    { name: 'Fort Aguada', rating: 4.2, type: 'Historical', desc: '17th-century Portuguese fort' }
                ]
            },
            'Jaipur': {
                name: 'Jaipur',
                state: 'Rajasthan',
                description: 'Jaipur, the capital of Rajasthan, is known as the Pink City due to the color of its buildings. It\'s famous for its palaces, forts, and vibrant culture.',
                safety: { score: 8.2, level: 'high', desc: 'Safe with Normal Precautions' },
                coordinates: [26.9124, 75.7873],
                weather: { temp: '35°C', desc: 'Hot & Dry', humidity: '45%' },
                bestTime: 'October to March for pleasant weather',
                facts: [
                    'Population: 3+ million',
                    'Languages: Hindi, Rajasthani, English',
                    'Known as: Pink City',
                    'Famous for: Palaces, Forts, Handicrafts'
                ],
                attractions: [
                    { name: 'Hawa Mahal', rating: 4.4, type: 'Palace', desc: 'Iconic palace with intricate lattice work' },
                    { name: 'Amber Fort', rating: 4.6, type: 'Fort', desc: 'Magnificent hilltop fort with stunning architecture' },
                    { name: 'City Palace', rating: 4.5, type: 'Palace', desc: 'Royal residence with museums and courtyards' },
                    { name: 'Jantar Mantar', rating: 4.3, type: 'Observatory', desc: 'UNESCO World Heritage astronomical observatory' }
                ]
            },
            'Kerala': {
                name: 'Kerala',
                state: 'Kerala',
                description: 'Kerala, a state on India\'s tropical Malabar Coast, has nearly 600km of Arabian Sea shoreline. It\'s known for its palm-lined beaches and backwaters.',
                safety: { score: 8.8, level: 'high', desc: 'Very Safe for All Travelers' },
                coordinates: [10.8505, 76.2711],
                weather: { temp: '26°C', desc: 'Tropical', humidity: '85%' },
                bestTime: 'September to March for backwaters and beaches',
                facts: [
                    'Population: 35+ million',
                    'Languages: Malayalam, English, Hindi',
                    'Known as: God\'s Own Country',
                    'Famous for: Backwaters, Spices, Ayurveda'
                ],
                attractions: [
                    { name: 'Alleppey Backwaters', rating: 4.7, type: 'Nature', desc: 'Serene network of canals and lagoons' },
                    { name: 'Munnar Hill Station', rating: 4.5, type: 'Hill Station', desc: 'Tea plantations and mountain views' },
                    { name: 'Periyar Wildlife Sanctuary', rating: 4.4, type: 'Wildlife', desc: 'Tiger reserve with boat safaris' },
                    { name: 'Kovalam Beach', rating: 4.3, type: 'Beach', desc: 'Crescent-shaped beach with lighthouse' }
                ]
            }
        };
    }

    initCommentsData() {
        return {
            'Delhi': [
                { user: 'Priya S.', avatar: 'P', rating: 4, date: '2 days ago', comment: 'Amazing historical sites! Red Fort and India Gate are must-visits. Traffic can be heavy but metro is convenient.' },
                { user: 'John M.', avatar: 'J', rating: 5, date: '1 week ago', comment: 'Incredible food scene and rich culture. Delhi has something for everyone. Just be prepared for the crowds!' },
                { user: 'Amit K.', avatar: 'A', rating: 4, date: '2 weeks ago', comment: 'Great mix of old and new. Loved exploring Old Delhi markets. Weather was hot but manageable in winter.' }
            ],
            'Mumbai': [
                { user: 'Sarah L.', avatar: 'S', rating: 5, date: '3 days ago', comment: 'The city never sleeps! Marine Drive at sunset is magical. Street food is incredible but choose clean places.' },
                { user: 'Raj P.', avatar: 'R', rating: 4, date: '5 days ago', comment: 'Bollywood tour was fantastic! Gateway of India is iconic. Local trains are efficient but crowded during peak hours.' }
            ],
            'Goa': [
                { user: 'Maria C.', avatar: 'M', rating: 5, date: '1 day ago', comment: 'Perfect beach destination! Clean beaches, great seafood, and friendly locals. Felt very safe throughout my stay.' },
                { user: 'David W.', avatar: 'D', rating: 5, date: '4 days ago', comment: 'Relaxing and beautiful. Portuguese architecture is stunning. Great for both adventure and relaxation.' }
            ],
            'Jaipur': [
                { user: 'Lisa T.', avatar: 'L', rating: 4, date: '6 days ago', comment: 'Pink City is truly magical! Hawa Mahal and Amber Fort are breathtaking. Haggle in markets for better prices.' },
                { user: 'Vikram S.', avatar: 'V', rating: 5, date: '1 week ago', comment: 'Royal experience! Palace architecture is magnificent. Try traditional Rajasthani thali - absolutely delicious!' }
            ],
            'Kerala': [
                { user: 'Emma R.', avatar: 'E', rating: 5, date: '2 days ago', comment: 'Backwater cruise was serene and peaceful. Ayurvedic treatments were rejuvenating. Very clean and safe state.' },
                { user: 'Arjun N.', avatar: 'A', rating: 5, date: '1 week ago', comment: 'God\'s own country indeed! Munnar tea gardens are beautiful. Spice plantations tour was educational and fun.' }
            ]
        };
    }

    initNewsData() {
        return {
            'Delhi': [
                { title: 'Delhi Metro Extends Pink Line Service', source: 'Delhi Metro Rail', time: '2 hours ago', desc: 'New stations added to improve connectivity in South Delhi areas.' },
                { title: 'Red Fort Light & Sound Show Resumes', source: 'Tourism Board', time: '1 day ago', desc: 'Popular evening show returns with enhanced technology and storytelling.' },
                { title: 'Air Quality Improves in Delhi NCR', source: 'Environment News', time: '2 days ago', desc: 'Recent measures show positive impact on air pollution levels.' }
            ],
            'Mumbai': [
                { title: 'Mumbai Local Trains Get New Coaches', source: 'Railway News', time: '3 hours ago', desc: 'Modern air-conditioned coaches introduced on Western line.' },
                { title: 'Gateway of India Restoration Complete', source: 'Heritage Committee', time: '1 day ago', desc: 'Iconic monument undergoes successful conservation work.' }
            ],
            'Goa': [
                { title: 'Goa Tourism Season Opens Successfully', source: 'Goa Tourism', time: '1 hour ago', desc: 'Record number of tourists arrive for winter season.' },
                { title: 'New Water Sports Safety Guidelines', source: 'Coastal Security', time: '6 hours ago', desc: 'Enhanced safety measures for beach activities implemented.' }
            ],
            'Jaipur': [
                { title: 'Amber Fort Night Illumination Extended', source: 'Rajasthan Tourism', time: '4 hours ago', desc: 'Popular night lighting show extended through winter months.' },
                { title: 'Jaipur Literature Festival Dates Announced', source: 'Cultural Events', time: '2 days ago', desc: 'World\'s largest free literary festival returns in January.' }
            ],
            'Kerala': [
                { title: 'Monsoon Tourism Package Launched', source: 'Kerala Tourism', time: '5 hours ago', desc: 'Special packages for experiencing Kerala during monsoon season.' },
                { title: 'Munnar Tea Museum Reopens', source: 'Hill Station News', time: '1 day ago', desc: 'Popular museum showcases tea plantation history and process.' }
            ]
        };
    }

    searchDestination() {
        const query = document.getElementById('destinationSearch').value.trim();
        if (!query) return;
        
        // Show quick recommendations first
        this.showQuickRecommendations(query);
        
        // Then load full destination data
        setTimeout(() => {
            this.quickSearch(query);
        }, 500);
    }

    quickSearch(destination) {
        // First try existing data
        let destData = this.destinations[destination];
        let cityInfo = null;
        
        // If not found in existing data, use universal city recommendations
        if (!destData) {
            cityInfo = this.cityRecommendations.getCityRecommendations(destination);
            if (!cityInfo.found) {
                window.tripifyApp?.showNotification(`Searching for "${destination}"... Showing general recommendations.`, 'info');
            } else {
                window.tripifyApp?.showNotification(`Found "${cityInfo.city}" in ${cityInfo.state}!`, 'success');
            }
            
            // Create destination data from city recommendations
            destData = this.createDestinationFromCityInfo(cityInfo, destination);
        }

        this.currentDestination = destination;
        this.displayDestination(destData);
        document.getElementById('searchResults').style.display = 'block';
        document.getElementById('searchResults').scrollIntoView({ behavior: 'smooth' });
    }

    displayDestination(data) {
        // Update header
        document.getElementById('destinationName').textContent = data.name;
        document.getElementById('destinationState').textContent = data.state;
        
        // Update weather
        document.getElementById('weatherTemp').textContent = data.weather.temp;
        document.getElementById('weatherDesc').textContent = data.weather.desc;
        
        // Update safety meter
        const safetyFill = document.getElementById('safetyFill');
        const safetyScore = document.getElementById('safetyScore');
        const safetyDesc = document.getElementById('safetyDesc');
        
        safetyFill.style.width = `${data.safety.score * 10}%`;
        safetyFill.className = `safety-fill safety-${data.safety.level}`;
        safetyScore.textContent = `${data.safety.score}/10`;
        safetyDesc.textContent = data.safety.desc;
        
        // Update overview tab
        document.getElementById('destinationDescription').textContent = data.description;
        document.getElementById('bestTime').textContent = data.bestTime;
        
        // Update quick facts
        const factsContainer = document.getElementById('quickFacts');
        factsContainer.innerHTML = data.facts.map(fact => 
            `<div style="padding: 8px 12px; background: rgba(255, 107, 53, 0.1); border-radius: 6px; font-size: 0.9rem;">${fact}</div>`
        ).join('');
        
        // Update safety details
        const safetyDetails = document.getElementById('safetyDetails');
        const safetyInfo = this.getSafetyInfo(data.safety.level);
        safetyDetails.innerHTML = safetyInfo.map(info => 
            `<div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span class="material-icons" style="color: ${info.color}; font-size: 1.2rem;">${info.icon}</span>
                <span style="color: var(--text-secondary);">${info.text}</span>
            </div>`
        ).join('');
        
        // Update attractions
        this.displayAttractions(data.attractions);
        
        // Update comments
        this.displayComments();
        
        // Update news
        this.displayNews();
        
        // Initialize map
        this.initializeMap(data.coordinates, data.name);
    }

    getSafetyInfo(level) {
        const safetyData = {
            high: [
                { icon: 'check_circle', color: '#10b981', text: 'Low crime rate for tourists' },
                { icon: 'local_police', color: '#10b981', text: 'Good police presence' },
                { icon: 'medical_services', color: '#10b981', text: 'Quality healthcare available' },
                { icon: 'wifi', color: '#10b981', text: 'Reliable communication networks' }
            ],
            medium: [
                { icon: 'warning', color: '#f59e0b', text: 'Exercise normal precautions' },
                { icon: 'groups', color: '#f59e0b', text: 'Stay in groups during night' },
                { icon: 'phone', color: '#10b981', text: 'Keep emergency contacts handy' },
                { icon: 'local_hospital', color: '#10b981', text: 'Medical facilities available' }
            ],
            low: [
                { icon: 'error', color: '#ef4444', text: 'Higher crime rate - be cautious' },
                { icon: 'visibility', color: '#ef4444', text: 'Avoid isolated areas' },
                { icon: 'schedule', color: '#f59e0b', text: 'Limit night activities' },
                { icon: 'security', color: '#f59e0b', text: 'Use registered accommodations only' }
            ]
        };
        return safetyData[level] || safetyData.medium;
    }

    displayAttractions(attractions) {
        const container = document.getElementById('touristSpots');
        container.innerHTML = attractions.map(spot => `
            <div class="spot-card">
                <h4 style="margin-bottom: 8px; color: var(--text-primary);">${spot.name}</h4>
                <div class="spot-rating">
                    <div class="stars">${'★'.repeat(Math.floor(spot.rating))}${'☆'.repeat(5-Math.floor(spot.rating))}</div>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${spot.rating}/5</span>
                </div>
                <div style="background: rgba(255, 107, 53, 0.1); color: var(--primary-color); padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; display: inline-block; margin-bottom: 8px;">
                    ${spot.type}
                </div>
                <p style="color: var(--text-secondary); font-size: 0.9rem; line-height: 1.4;">${spot.desc}</p>
                <button class="btn btn-secondary" style="margin-top: 12px; padding: 8px 16px; font-size: 0.9rem;" onclick="showOnMap('${spot.name}')">
                    <span class="material-icons" style="font-size: 1rem;">place</span>
                    Show on Map
                </button>
            </div>
        `).join('');
    }

    displayComments() {
        const comments = this.comments[this.currentDestination] || [];
        const container = document.getElementById('commentsList');
        
        container.innerHTML = comments.map(comment => `
            <div class="comment-card">
                <div class="comment-header">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div class="user-avatar">${comment.avatar}</div>
                        <div>
                            <div style="font-weight: 600; color: var(--text-primary);">${comment.user}</div>
                            <div style="font-size: 0.9rem; color: var(--text-secondary);">${comment.date}</div>
                        </div>
                    </div>
                    <div class="stars" style="color: #fbbf24;">${'★'.repeat(comment.rating)}${'☆'.repeat(5-comment.rating)}</div>
                </div>
                <p style="color: var(--text-secondary); line-height: 1.5;">${comment.comment}</p>
            </div>
        `).join('');
    }

    displayNews() {
        const news = this.news[this.currentDestination] || [];
        const container = document.getElementById('newsList');
        
        container.innerHTML = news.map(item => `
            <div class="news-item">
                <div class="news-thumbnail"></div>
                <div class="news-content">
                    <h4>${item.title}</h4>
                    <div class="news-meta">${item.source} • ${item.time}</div>
                    <p style="color: var(--text-secondary); line-height: 1.4;">${item.desc}</p>
                </div>
            </div>
        `).join('');
    }

    initializeMap(coordinates, name) {
        const container = document.getElementById('mapContainer');
        container.innerHTML = '';
        
        this.map = L.map('mapContainer').setView(coordinates, 12);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);
        
        // Add destination marker
        L.marker(coordinates).addTo(this.map)
            .bindPopup(`<b>${name}</b><br>Click for more information`)
            .openPopup();
        
        // Add user location if available
        if (this.userLocation) {
            const userIcon = L.divIcon({
                className: 'user-location-marker',
                html: '<div style="background: #4285f4; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });
            
            L.marker(this.userLocation, { icon: userIcon }).addTo(this.map)
                .bindPopup('<b>Your Location</b><br>Current position')
                .openPopup();
        }
        
        // Add tourist attractions to map
        this.addAttractionsToMap(coordinates, name);
    }

    showTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.style.display = 'none';
        });
        
        // Remove active class from all buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Show selected tab
        document.getElementById(`tab-${tabName}`).style.display = 'block';
        
        // Add active class to clicked button
        event.target.classList.add('active');
        
        // Refresh map if map tab is shown
        if (tabName === 'map' && this.map) {
            setTimeout(() => this.map.invalidateSize(), 100);
        }
    }

    addComment() {
        const commentText = document.getElementById('newComment').value.trim();
        if (!commentText) return;
        
        const newComment = {
            user: 'You',
            avatar: 'Y',
            rating: 5,
            date: 'Just now',
            comment: commentText
        };
        
        if (!this.comments[this.currentDestination]) {
            this.comments[this.currentDestination] = [];
        }
        
        this.comments[this.currentDestination].unshift(newComment);
        this.displayComments();
        
        document.getElementById('newComment').value = '';
        window.tripifyApp?.showNotification('Review posted successfully!', 'info');
    }
}

// Global functions
function searchDestination() {
    window.destinationSearch.searchDestination();
}

function quickSearch(destination) {
    window.destinationSearch.quickSearch(destination);
}

function showTab(tabName) {
    window.destinationSearch.showTab(tabName);
}

function addComment() {
    window.destinationSearch.addComment();
}

function showOnMap(placeName) {
    showTab('map');
    window.tripifyApp?.showNotification(`Showing ${placeName} on map`, 'info');
    
    // Highlight the attraction on map if available
    if (window.destinationSearch.map) {
        window.destinationSearch.map.eachLayer((layer) => {
            if (layer.getPopup && layer.getPopup() && layer.getPopup().getContent().includes(placeName)) {
                layer.openPopup();
            }
        });
    }
}

function showDirections() {
    window.tripifyApp?.showNotification('Directions feature coming soon!', 'info');
}

function showNearbyPlaces() {
    window.tripifyApp?.showNotification('Nearby places feature coming soon!', 'info');
}

function downloadOfflineMap() {
    window.tripifyApp?.showNotification('Offline map download started!', 'info');
}

// Additional methods for enhanced functionality
DestinationSearch.prototype.getUserLocation = function() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                this.userLocation = [position.coords.latitude, position.coords.longitude];
                console.log('User location obtained:', this.userLocation);
            },
            (error) => {
                console.log('Location access denied or unavailable');
            }
        );
    }
};

DestinationSearch.prototype.initSearchSuggestions = function() {
    const searchInput = document.getElementById('destinationSearch');
    const allCities = this.cityRecommendations.getAllCities();
    
    // Create suggestions dropdown
    const suggestionsDiv = document.createElement('div');
    suggestionsDiv.id = 'searchSuggestions';
    suggestionsDiv.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        display: none;
        max-height: 300px;
        overflow-y: auto;
    `;
    
    searchInput.parentNode.style.position = 'relative';
    searchInput.parentNode.appendChild(suggestionsDiv);
    
    searchInput.addEventListener('input', (e) => {
        const value = e.target.value.toLowerCase();
        if (value.length < 2) {
            suggestionsDiv.style.display = 'none';
            return;
        }
        
        const matches = allCities.filter(city => 
            city.toLowerCase().includes(value)
        ).slice(0, 10); // Limit to 10 suggestions
        
        if (matches.length > 0) {
            suggestionsDiv.innerHTML = matches.map(city => {
                const cityInfo = this.cityRecommendations.getCityRecommendations(city);
                return `<div style="padding: 12px; cursor: pointer; border-bottom: 1px solid #f3f4f6;" onclick="selectSuggestion('${city}')">
                    <strong>${city}</strong>
                    <div style="font-size: 0.9rem; color: #6b7280;">${cityInfo.state} • ${cityInfo.type}</div>
                </div>`;
            }).join('');
            suggestionsDiv.style.display = 'block';
        } else {
            suggestionsDiv.style.display = 'none';
        }
    });
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !suggestionsDiv.contains(e.target)) {
            suggestionsDiv.style.display = 'none';
        }
    });
};

DestinationSearch.prototype.showQuickRecommendations = function(city) {
    // Try existing quick recommendations first
    let recommendations = this.quickRecommendations[city];
    
    // If not found, use universal city recommendations
    if (!recommendations) {
        const cityInfo = this.cityRecommendations.getCityRecommendations(city);
        recommendations = cityInfo.recommendations.slice(0, 5); // Top 5 recommendations
    }
    
    if (!recommendations || recommendations.length === 0) return;
    
    // Create quick recommendations popup
    const popup = document.createElement('div');
    popup.id = 'quickRecommendations';
    popup.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 32px;
        border-radius: 16px;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    `;
    
    popup.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
            <h3 style="margin: 0; color: var(--text-primary); font-family: 'Poppins', sans-serif;">🌟 Quick Recommendations for ${city}</h3>
            <button onclick="closeQuickRecommendations()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #6b7280;">&times;</button>
        </div>
        <div style="margin-bottom: 20px; color: var(--text-secondary);">Here are the top attractions you shouldn't miss:</div>
        <div style="display: grid; gap: 12px;">
            ${recommendations.map(place => `
                <div style="padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-weight: 600; color: var(--text-primary);">${place.name}</div>
                        <div style="font-size: 0.9rem; color: var(--text-secondary); margin: 4px 0;">${place.type} • ${place.time}</div>
                        <div style="color: #fbbf24;">${'★'.repeat(Math.floor(place.rating))} ${place.rating}</div>
                    </div>
                    <button class="btn btn-secondary" style="padding: 8px 12px; font-size: 0.8rem;" onclick="addToItinerary('${place.name}')">
                        Add to Trip
                    </button>
                </div>
            `).join('')}
        </div>
        <div style="margin-top: 24px; text-align: center;">
            <button class="btn" onclick="closeQuickRecommendations(); window.destinationSearch.quickSearch('${city}');">
                View Complete Information
            </button>
        </div>
    `;
    
    // Add backdrop
    const backdrop = document.createElement('div');
    backdrop.id = 'quickRecommendationsBackdrop';
    backdrop.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 9999;
    `;
    backdrop.onclick = () => closeQuickRecommendations();
    
    document.body.appendChild(backdrop);
    document.body.appendChild(popup);
};

DestinationSearch.prototype.addAttractionsToMap = function(centerCoords, cityName) {
    const attractions = this.destinations[cityName]?.attractions || [];
    
    // Add attraction markers around the city center
    attractions.forEach((attraction, index) => {
        // Generate coordinates around the city center
        const lat = centerCoords[0] + (Math.random() - 0.5) * 0.1;
        const lng = centerCoords[1] + (Math.random() - 0.5) * 0.1;
        
        const attractionIcon = L.divIcon({
            className: 'attraction-marker',
            html: `<div style="background: var(--primary-color); color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${index + 1}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
        
        L.marker([lat, lng], { icon: attractionIcon }).addTo(this.map)
            .bindPopup(`
                <div style="min-width: 200px;">
                    <h4 style="margin: 0 0 8px 0; color: var(--text-primary);">${attraction.name}</h4>
                    <div style="color: var(--text-secondary); margin-bottom: 8px;">${attraction.type}</div>
                    <div style="color: #fbbf24; margin-bottom: 8px;">${'★'.repeat(Math.floor(attraction.rating))} ${attraction.rating}/5</div>
                    <p style="margin: 0; font-size: 0.9rem; color: var(--text-secondary);">${attraction.desc}</p>
                </div>
            `);
    });
};

// Global functions for popup interactions
function selectSuggestion(city) {
    document.getElementById('destinationSearch').value = city;
    document.getElementById('searchSuggestions').style.display = 'none';
    window.destinationSearch.searchDestination();
}

function closeQuickRecommendations() {
    const popup = document.getElementById('quickRecommendations');
    const backdrop = document.getElementById('quickRecommendationsBackdrop');
    if (popup) popup.remove();
    if (backdrop) backdrop.remove();
}

function addToItinerary(placeName) {
    window.tripifyApp?.showNotification(`${placeName} added to your itinerary!`, 'info');
}

// Add method to create destination data from city info
DestinationSearch.prototype.createDestinationFromCityInfo = function(cityInfo, cityName) {
    return {
        name: cityInfo.city || cityName,
        state: cityInfo.state,
        description: `${cityInfo.city || cityName} is a beautiful ${cityInfo.type} destination in ${cityInfo.state}. Discover its unique attractions and cultural heritage.`,
        safety: { 
            score: 7.5, 
            level: 'medium', 
            desc: 'Generally Safe - Follow standard travel precautions' 
        },
        coordinates: cityInfo.coordinates,
        weather: { temp: '25°C', condition: 'Pleasant' },
        attractions: cityInfo.recommendations.map(rec => ({
            name: rec.name,
            type: rec.type,
            rating: rec.rating,
            desc: rec.description || `Experience the best of ${rec.name} in ${cityInfo.city || cityName}`
        }))
    };
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Add delay to ensure all scripts are loaded
    setTimeout(() => {
        try {
            window.destinationSearch = new DestinationSearch();
            console.log('Destination Search initialized successfully');
        } catch (error) {
            console.error('Error initializing Destination Search:', error);
            // Fallback initialization without city recommendations
            window.destinationSearch = new DestinationSearchFallback();
        }
    }, 100);
});

// Fallback class if CityRecommendations fails to load
class DestinationSearchFallback {
    constructor() {
        this.map = null;
        this.currentDestination = null;
        this.userLocation = null;
        this.destinations = this.initDestinationData();
        this.comments = this.initCommentsData();
        this.news = this.initNewsData();
        this.quickRecommendations = this.initQuickRecommendations();
        this.init();
    }

    init() {
        document.getElementById('destinationSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchDestination();
            }
        });
        this.getUserLocation();
        this.initBasicSearchSuggestions();
    }

    initBasicSearchSuggestions() {
        const searchInput = document.getElementById('destinationSearch');
        const suggestions = Object.keys(this.destinations);
        
        const suggestionsDiv = document.createElement('div');
        suggestionsDiv.id = 'searchSuggestions';
        suggestionsDiv.style.cssText = `
            position: absolute; top: 100%; left: 0; right: 0; background: white;
            border: 1px solid #e5e7eb; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 1000; display: none; max-height: 200px; overflow-y: auto;
        `;
        
        searchInput.parentNode.style.position = 'relative';
        searchInput.parentNode.appendChild(suggestionsDiv);
        
        searchInput.addEventListener('input', (e) => {
            const value = e.target.value.toLowerCase();
            if (value.length < 2) {
                suggestionsDiv.style.display = 'none';
                return;
            }
            
            const matches = suggestions.filter(city => city.toLowerCase().includes(value));
            if (matches.length > 0) {
                suggestionsDiv.innerHTML = matches.map(city => 
                    `<div style="padding: 12px; cursor: pointer; border-bottom: 1px solid #f3f4f6;" onclick="selectSuggestion('${city}')">
                        <strong>${city}</strong>
                        <div style="font-size: 0.9rem; color: #6b7280;">${this.destinations[city].state}</div>
                    </div>`
                ).join('');
                suggestionsDiv.style.display = 'block';
            } else {
                suggestionsDiv.style.display = 'none';
            }
        });
        
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !suggestionsDiv.contains(e.target)) {
                suggestionsDiv.style.display = 'none';
            }
        });
    }

    searchDestination() {
        const query = document.getElementById('destinationSearch').value.trim();
        if (!query) return;
        
        const recommendations = this.quickRecommendations[query];
        if (recommendations) {
            this.showQuickRecommendations(query);
        }
        
        setTimeout(() => {
            this.quickSearch(query);
        }, 500);
    }

    quickSearch(destination) {
        const destData = this.destinations[destination];
        if (!destData) {
            window.tripifyApp?.showNotification(`Destination "${destination}" not found. Try Delhi, Mumbai, Goa, Jaipur, or Kerala.`, 'error');
            return;
        }

        this.currentDestination = destination;
        this.displayDestination(destData);
        document.getElementById('searchResults').style.display = 'block';
        document.getElementById('searchResults').scrollIntoView({ behavior: 'smooth' });
    }

    showQuickRecommendations(city) {
        const recommendations = this.quickRecommendations[city];
        if (!recommendations) return;
        
        const popup = document.createElement('div');
        popup.id = 'quickRecommendations';
        popup.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: white; padding: 32px; border-radius: 16px;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); z-index: 10000;
            max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;
        `;
        
        popup.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h3 style="margin: 0; color: var(--text-primary); font-family: 'Poppins', sans-serif;">🌟 Quick Recommendations for ${city}</h3>
                <button onclick="closeQuickRecommendations()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #6b7280;">&times;</button>
            </div>
            <div style="margin-bottom: 20px; color: var(--text-secondary);">Here are the top attractions you shouldn't miss:</div>
            <div style="display: grid; gap: 12px;">
                ${recommendations.map(place => `
                    <div style="padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <div style="font-weight: 600; color: var(--text-primary);">${place.name}</div>
                            <div style="font-size: 0.9rem; color: var(--text-secondary); margin: 4px 0;">${place.type} • ${place.time}</div>
                            <div style="color: #fbbf24;">${'★'.repeat(Math.floor(place.rating))} ${place.rating}</div>
                        </div>
                        <button class="btn btn-secondary" style="padding: 8px 12px; font-size: 0.8rem;" onclick="addToItinerary('${place.name}')">
                            Add to Trip
                        </button>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: 24px; text-align: center;">
                <button class="btn" onclick="closeQuickRecommendations(); window.destinationSearch.quickSearch('${city}');">
                    View Complete Information
                </button>
            </div>
        `;
        
        const backdrop = document.createElement('div');
        backdrop.id = 'quickRecommendationsBackdrop';
        backdrop.style.cssText = `
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0, 0, 0, 0.5); z-index: 9999;
        `;
        backdrop.onclick = () => closeQuickRecommendations();
        
        document.body.appendChild(backdrop);
        document.body.appendChild(popup);
    }

    getUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = [position.coords.latitude, position.coords.longitude];
                    console.log('User location obtained:', this.userLocation);
                },
                (error) => {
                    console.log('Location access denied or unavailable');
                }
            );
        }
    }

}
