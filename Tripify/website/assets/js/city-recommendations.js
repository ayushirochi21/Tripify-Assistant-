// Universal City Recommendations System for India
class CityRecommendations {
    constructor() {
        this.indianCities = this.initIndianCitiesData();
        this.defaultRecommendations = this.initDefaultRecommendations();
    }

    initIndianCitiesData() {
        return {
            // Major Cities
            'Delhi': { lat: 28.6139, lng: 77.2090, state: 'Delhi', type: 'capital' },
            'Mumbai': { lat: 19.0760, lng: 72.8777, state: 'Maharashtra', type: 'metro' },
            'Bangalore': { lat: 12.9716, lng: 77.5946, state: 'Karnataka', type: 'metro' },
            'Kolkata': { lat: 22.5726, lng: 88.3639, state: 'West Bengal', type: 'metro' },
            'Chennai': { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu', type: 'metro' },
            'Hyderabad': { lat: 17.3850, lng: 78.4867, state: 'Telangana', type: 'metro' },
            'Pune': { lat: 18.5204, lng: 73.8567, state: 'Maharashtra', type: 'metro' },
            'Ahmedabad': { lat: 23.0225, lng: 72.5714, state: 'Gujarat', type: 'metro' },
            
            // Tourist Destinations
            'Goa': { lat: 15.2993, lng: 74.1240, state: 'Goa', type: 'beach' },
            'Jaipur': { lat: 26.9124, lng: 75.7873, state: 'Rajasthan', type: 'heritage' },
            'Udaipur': { lat: 24.5854, lng: 73.7125, state: 'Rajasthan', type: 'heritage' },
            'Agra': { lat: 27.1767, lng: 78.0081, state: 'Uttar Pradesh', type: 'heritage' },
            'Varanasi': { lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh', type: 'spiritual' },
            'Rishikesh': { lat: 30.0869, lng: 78.2676, state: 'Uttarakhand', type: 'spiritual' },
            'Manali': { lat: 32.2396, lng: 77.1887, state: 'Himachal Pradesh', type: 'hill' },
            'Shimla': { lat: 31.1048, lng: 77.1734, state: 'Himachal Pradesh', type: 'hill' },
            'Darjeeling': { lat: 27.0360, lng: 88.2627, state: 'West Bengal', type: 'hill' },
            'Ooty': { lat: 11.4064, lng: 76.6932, state: 'Tamil Nadu', type: 'hill' },
            'Munnar': { lat: 10.0889, lng: 77.0595, state: 'Kerala', type: 'hill' },
            'Alleppey': { lat: 9.4981, lng: 76.3388, state: 'Kerala', type: 'backwater' },
            'Kochi': { lat: 9.9312, lng: 76.2673, state: 'Kerala', type: 'coastal' },
            'Mysore': { lat: 12.2958, lng: 76.6394, state: 'Karnataka', type: 'heritage' },
            'Hampi': { lat: 15.3350, lng: 76.4600, state: 'Karnataka', type: 'heritage' },
            'Jodhpur': { lat: 26.2389, lng: 73.0243, state: 'Rajasthan', type: 'heritage' },
            'Pushkar': { lat: 26.4899, lng: 74.5511, state: 'Rajasthan', type: 'spiritual' },
            'Amritsar': { lat: 31.6340, lng: 74.8723, state: 'Punjab', type: 'spiritual' },
            'Haridwar': { lat: 29.9457, lng: 78.1642, state: 'Uttarakhand', type: 'spiritual' },
            'Leh': { lat: 34.1526, lng: 77.5771, state: 'Ladakh', type: 'adventure' },
            'Srinagar': { lat: 34.0837, lng: 74.7973, state: 'Kashmir', type: 'scenic' },
            'Gangtok': { lat: 27.3389, lng: 88.6065, state: 'Sikkim', type: 'hill' },
            'Shillong': { lat: 25.5788, lng: 91.8933, state: 'Meghalaya', type: 'hill' },
            'Guwahati': { lat: 26.1445, lng: 91.7362, state: 'Assam', type: 'gateway' },
            'Bhubaneswar': { lat: 20.2961, lng: 85.8245, state: 'Odisha', type: 'heritage' },
            'Puri': { lat: 19.8135, lng: 85.8312, state: 'Odisha', type: 'spiritual' },
            'Konark': { lat: 19.8877, lng: 86.0945, state: 'Odisha', type: 'heritage' },
            'Khajuraho': { lat: 24.8318, lng: 79.9199, state: 'Madhya Pradesh', type: 'heritage' },
            'Bhopal': { lat: 23.2599, lng: 77.4126, state: 'Madhya Pradesh', type: 'heritage' },
            'Indore': { lat: 22.7196, lng: 75.8577, state: 'Madhya Pradesh', type: 'commercial' },
            'Ujjain': { lat: 23.1765, lng: 75.7885, state: 'Madhya Pradesh', type: 'spiritual' },
            'Mount Abu': { lat: 24.5925, lng: 72.7156, state: 'Rajasthan', type: 'hill' },
            'Ranthambore': { lat: 26.0173, lng: 76.5026, state: 'Rajasthan', type: 'wildlife' },
            'Jim Corbett': { lat: 29.5316, lng: 78.9462, state: 'Uttarakhand', type: 'wildlife' },
            'Kaziranga': { lat: 26.5775, lng: 93.1714, state: 'Assam', type: 'wildlife' },
            'Sundarbans': { lat: 21.9497, lng: 89.1833, state: 'West Bengal', type: 'wildlife' },
            'Andaman': { lat: 11.7401, lng: 92.6586, state: 'Andaman & Nicobar', type: 'island' },
            'Lakshadweep': { lat: 10.5667, lng: 72.6417, state: 'Lakshadweep', type: 'island' },
            'Pondicherry': { lat: 11.9416, lng: 79.8083, state: 'Puducherry', type: 'coastal' },
            'Mahabalipuram': { lat: 12.6269, lng: 80.1927, state: 'Tamil Nadu', type: 'heritage' },
            'Kanyakumari': { lat: 8.0883, lng: 77.5385, state: 'Tamil Nadu', type: 'coastal' },
            'Madurai': { lat: 9.9252, lng: 78.1198, state: 'Tamil Nadu', type: 'heritage' },
            'Thanjavur': { lat: 10.7870, lng: 79.1378, state: 'Tamil Nadu', type: 'heritage' },
            'Coimbatore': { lat: 11.0168, lng: 76.9558, state: 'Tamil Nadu', type: 'commercial' },
            'Kodaikanal': { lat: 10.2381, lng: 77.4892, state: 'Tamil Nadu', type: 'hill' },
            'Vellore': { lat: 12.9165, lng: 79.1325, state: 'Tamil Nadu', type: 'heritage' },
            'Tirupati': { lat: 13.6288, lng: 79.4192, state: 'Andhra Pradesh', type: 'spiritual' },
            'Visakhapatnam': { lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh', type: 'coastal' },
            'Vijayawada': { lat: 16.5062, lng: 80.6480, state: 'Andhra Pradesh', type: 'commercial' },
            'Warangal': { lat: 17.9689, lng: 79.5941, state: 'Telangana', type: 'heritage' },
            'Bijapur': { lat: 16.8302, lng: 75.7100, state: 'Karnataka', type: 'heritage' },
            'Badami': { lat: 15.9149, lng: 75.6767, state: 'Karnataka', type: 'heritage' },
            'Belur': { lat: 13.1622, lng: 75.8648, state: 'Karnataka', type: 'heritage' },
            'Halebidu': { lat: 13.2320, lng: 75.9980, state: 'Karnataka', type: 'heritage' },
            'Chikmagalur': { lat: 13.3161, lng: 75.7720, state: 'Karnataka', type: 'hill' },
            'Coorg': { lat: 12.3375, lng: 75.8069, state: 'Karnataka', type: 'hill' },
            'Gokarna': { lat: 14.5492, lng: 74.3200, state: 'Karnataka', type: 'coastal' },
            'Udupi': { lat: 13.3409, lng: 74.7421, state: 'Karnataka', type: 'coastal' },
            'Mangalore': { lat: 12.9141, lng: 74.8560, state: 'Karnataka', type: 'coastal' },
            'Nashik': { lat: 19.9975, lng: 73.7898, state: 'Maharashtra', type: 'spiritual' },
            'Aurangabad': { lat: 19.8762, lng: 75.3433, state: 'Maharashtra', type: 'heritage' },
            'Ajanta': { lat: 20.5519, lng: 75.7033, state: 'Maharashtra', type: 'heritage' },
            'Ellora': { lat: 20.0269, lng: 75.1789, state: 'Maharashtra', type: 'heritage' },
            'Lonavala': { lat: 18.7537, lng: 73.4068, state: 'Maharashtra', type: 'hill' },
            'Mahabaleshwar': { lat: 17.9220, lng: 73.6578, state: 'Maharashtra', type: 'hill' },
            'Kolhapur': { lat: 16.7050, lng: 74.2433, state: 'Maharashtra', type: 'heritage' },
            'Solapur': { lat: 17.6599, lng: 75.9064, state: 'Maharashtra', type: 'commercial' },
            'Nagpur': { lat: 21.1458, lng: 79.0882, state: 'Maharashtra', type: 'commercial' },
            'Akola': { lat: 20.7002, lng: 77.0082, state: 'Maharashtra', type: 'commercial' },
            'Amravati': { lat: 20.9374, lng: 77.7796, state: 'Maharashtra', type: 'commercial' },
            'Dwarka': { lat: 22.2394, lng: 68.9678, state: 'Gujarat', type: 'spiritual' },
            'Somnath': { lat: 20.8880, lng: 70.4017, state: 'Gujarat', type: 'spiritual' },
            'Kutch': { lat: 23.7337, lng: 69.8597, state: 'Gujarat', type: 'cultural' },
            'Vadodara': { lat: 22.3072, lng: 73.1812, state: 'Gujarat', type: 'heritage' },
            'Surat': { lat: 21.1702, lng: 72.8311, state: 'Gujarat', type: 'commercial' },
            'Rajkot': { lat: 22.3039, lng: 70.8022, state: 'Gujarat', type: 'commercial' },
            'Bhavnagar': { lat: 21.7645, lng: 72.1519, state: 'Gujarat', type: 'coastal' },
            'Junagadh': { lat: 21.5222, lng: 70.4579, state: 'Gujarat', type: 'heritage' },
            'Porbandar': { lat: 21.6417, lng: 69.6293, state: 'Gujarat', type: 'heritage' },
            'Diu': { lat: 20.7144, lng: 70.9876, state: 'Daman & Diu', type: 'coastal' },
            'Daman': { lat: 20.3974, lng: 72.8328, state: 'Daman & Diu', type: 'coastal' }
        };
    }

    initDefaultRecommendations() {
        return {
            'capital': [
                { name: 'Government Buildings', type: 'Administrative', rating: 4.2 },
                { name: 'Museums', type: 'Cultural', rating: 4.4 },
                { name: 'Historical Monuments', type: 'Heritage', rating: 4.5 },
                { name: 'Shopping Districts', type: 'Commercial', rating: 4.0 },
                { name: 'Local Markets', type: 'Cultural', rating: 4.3 }
            ],
            'metro': [
                { name: 'City Center', type: 'Urban', rating: 4.1 },
                { name: 'Shopping Malls', type: 'Commercial', rating: 4.0 },
                { name: 'Business District', type: 'Commercial', rating: 3.9 },
                { name: 'Cultural Centers', type: 'Cultural', rating: 4.2 },
                { name: 'Parks & Gardens', type: 'Nature', rating: 4.3 }
            ],
            'heritage': [
                { name: 'Ancient Temples', type: 'Religious', rating: 4.6 },
                { name: 'Historical Forts', type: 'Heritage', rating: 4.5 },
                { name: 'Palaces', type: 'Heritage', rating: 4.7 },
                { name: 'Archaeological Sites', type: 'Heritage', rating: 4.4 },
                { name: 'Museums', type: 'Cultural', rating: 4.3 }
            ],
            'spiritual': [
                { name: 'Sacred Temples', type: 'Religious', rating: 4.8 },
                { name: 'Ashrams', type: 'Spiritual', rating: 4.5 },
                { name: 'Ghats', type: 'Religious', rating: 4.6 },
                { name: 'Meditation Centers', type: 'Spiritual', rating: 4.4 },
                { name: 'Holy Rivers', type: 'Natural', rating: 4.7 }
            ],
            'beach': [
                { name: 'Pristine Beaches', type: 'Beach', rating: 4.5 },
                { name: 'Water Sports', type: 'Adventure', rating: 4.3 },
                { name: 'Beach Resorts', type: 'Leisure', rating: 4.2 },
                { name: 'Coastal Markets', type: 'Shopping', rating: 4.0 },
                { name: 'Sunset Points', type: 'Scenic', rating: 4.6 }
            ],
            'hill': [
                { name: 'Scenic Viewpoints', type: 'Scenic', rating: 4.7 },
                { name: 'Trekking Trails', type: 'Adventure', rating: 4.5 },
                { name: 'Hill Stations', type: 'Nature', rating: 4.6 },
                { name: 'Tea Gardens', type: 'Nature', rating: 4.4 },
                { name: 'Cable Car Rides', type: 'Adventure', rating: 4.3 }
            ],
            'wildlife': [
                { name: 'National Parks', type: 'Wildlife', rating: 4.6 },
                { name: 'Safari Tours', type: 'Adventure', rating: 4.5 },
                { name: 'Bird Watching', type: 'Nature', rating: 4.4 },
                { name: 'Nature Trails', type: 'Adventure', rating: 4.3 },
                { name: 'Wildlife Photography', type: 'Adventure', rating: 4.5 }
            ],
            'coastal': [
                { name: 'Coastal Temples', type: 'Religious', rating: 4.4 },
                { name: 'Fishing Villages', type: 'Cultural', rating: 4.2 },
                { name: 'Lighthouses', type: 'Heritage', rating: 4.1 },
                { name: 'Seafood Markets', type: 'Culinary', rating: 4.3 },
                { name: 'Marine Sanctuaries', type: 'Nature', rating: 4.5 }
            ],
            'island': [
                { name: 'Coral Reefs', type: 'Nature', rating: 4.8 },
                { name: 'Scuba Diving', type: 'Adventure', rating: 4.7 },
                { name: 'Island Hopping', type: 'Adventure', rating: 4.6 },
                { name: 'Beach Resorts', type: 'Leisure', rating: 4.4 },
                { name: 'Water Sports', type: 'Adventure', rating: 4.5 }
            ],
            'backwater': [
                { name: 'Houseboat Cruises', type: 'Leisure', rating: 4.8 },
                { name: 'Backwater Villages', type: 'Cultural', rating: 4.5 },
                { name: 'Coconut Groves', type: 'Nature', rating: 4.4 },
                { name: 'Traditional Fishing', type: 'Cultural', rating: 4.3 },
                { name: 'Ayurvedic Centers', type: 'Wellness', rating: 4.6 }
            ],
            'adventure': [
                { name: 'Mountain Climbing', type: 'Adventure', rating: 4.6 },
                { name: 'River Rafting', type: 'Adventure', rating: 4.5 },
                { name: 'Camping Sites', type: 'Adventure', rating: 4.4 },
                { name: 'Trekking Routes', type: 'Adventure', rating: 4.7 },
                { name: 'Paragliding', type: 'Adventure', rating: 4.5 }
            ]
        };
    }

    // Get city information and recommendations
    getCityRecommendations(cityName) {
        const city = this.findCity(cityName);
        if (!city) {
            return this.generateGenericRecommendations(cityName);
        }

        const cityData = this.indianCities[city];
        const recommendations = this.defaultRecommendations[cityData.type] || this.defaultRecommendations['metro'];
        
        return {
            found: true,
            city: city,
            coordinates: [cityData.lat, cityData.lng],
            state: cityData.state,
            type: cityData.type,
            recommendations: recommendations.map(rec => ({
                ...rec,
                time: this.getEstimatedTime(rec.type),
                description: this.getDescription(rec.name, cityData.type)
            }))
        };
    }

    // Find city with fuzzy matching
    findCity(searchTerm) {
        const cities = Object.keys(this.indianCities);
        const exactMatch = cities.find(city => 
            city.toLowerCase() === searchTerm.toLowerCase()
        );
        
        if (exactMatch) return exactMatch;

        // Fuzzy matching
        const partialMatch = cities.find(city => 
            city.toLowerCase().includes(searchTerm.toLowerCase()) ||
            searchTerm.toLowerCase().includes(city.toLowerCase())
        );
        
        return partialMatch;
    }

    // Generate recommendations for unknown cities
    generateGenericRecommendations(cityName) {
        return {
            found: false,
            city: cityName,
            coordinates: [20.5937, 78.9629], // Center of India
            state: 'Unknown',
            type: 'general',
            recommendations: [
                { name: 'Local Temples', type: 'Religious', rating: 4.2, time: '1-2 hours', description: 'Explore local religious sites and architecture' },
                { name: 'City Center', type: 'Urban', rating: 4.0, time: '2-3 hours', description: 'Visit the main commercial and cultural hub' },
                { name: 'Local Markets', type: 'Shopping', rating: 4.1, time: '1-2 hours', description: 'Experience local culture through traditional markets' },
                { name: 'Parks & Gardens', type: 'Nature', rating: 4.3, time: '1-2 hours', description: 'Relax in green spaces and natural areas' },
                { name: 'Historical Sites', type: 'Heritage', rating: 4.2, time: '2-3 hours', description: 'Discover local history and heritage monuments' }
            ]
        };
    }

    getEstimatedTime(type) {
        const timeMap = {
            'Religious': '1-2 hours',
            'Heritage': '2-3 hours',
            'Adventure': '4-6 hours',
            'Nature': '2-4 hours',
            'Cultural': '1-3 hours',
            'Commercial': '2-3 hours',
            'Scenic': '1-2 hours',
            'Leisure': '3-5 hours',
            'Wellness': '2-4 hours',
            'Culinary': '1-2 hours'
        };
        return timeMap[type] || '2-3 hours';
    }

    getDescription(placeName, cityType) {
        const descriptions = {
            'Government Buildings': 'Architectural marvels showcasing administrative heritage',
            'Museums': 'Rich collections of art, history, and culture',
            'Historical Monuments': 'Ancient structures telling stories of the past',
            'Shopping Districts': 'Modern retail and commercial centers',
            'Local Markets': 'Traditional bazaars with authentic local products',
            'City Center': 'Heart of urban life and commercial activity',
            'Shopping Malls': 'Modern shopping and entertainment complexes',
            'Business District': 'Corporate hub with modern architecture',
            'Cultural Centers': 'Venues for arts, performances, and exhibitions',
            'Parks & Gardens': 'Green spaces for relaxation and recreation',
            'Ancient Temples': 'Sacred sites with stunning architecture',
            'Historical Forts': 'Majestic fortifications from bygone eras',
            'Palaces': 'Royal residences showcasing grandeur',
            'Archaeological Sites': 'Ancient ruins and historical excavations',
            'Sacred Temples': 'Holy sites for spiritual experiences',
            'Ashrams': 'Spiritual centers for meditation and learning',
            'Ghats': 'Sacred steps leading to holy waters',
            'Meditation Centers': 'Peaceful places for inner reflection',
            'Holy Rivers': 'Sacred waterways with spiritual significance',
            'Pristine Beaches': 'Unspoiled coastal beauty',
            'Water Sports': 'Exciting aquatic adventures',
            'Beach Resorts': 'Luxury accommodations by the sea',
            'Coastal Markets': 'Seaside shopping experiences',
            'Sunset Points': 'Perfect spots for evening views',
            'Scenic Viewpoints': 'Breathtaking panoramic vistas',
            'Trekking Trails': 'Adventure paths through nature',
            'Hill Stations': 'Cool retreats in the mountains',
            'Tea Gardens': 'Lush plantations with aromatic teas',
            'Cable Car Rides': 'Aerial journeys with stunning views',
            'National Parks': 'Protected wilderness areas',
            'Safari Tours': 'Wildlife viewing expeditions',
            'Bird Watching': 'Ornithological experiences in nature',
            'Nature Trails': 'Guided walks through natural habitats',
            'Wildlife Photography': 'Capture amazing animal moments',
            'Coastal Temples': 'Spiritual sites by the sea',
            'Fishing Villages': 'Traditional maritime communities',
            'Lighthouses': 'Historic maritime navigation aids',
            'Seafood Markets': 'Fresh catch from local waters',
            'Marine Sanctuaries': 'Protected ocean ecosystems',
            'Coral Reefs': 'Underwater gardens of marine life',
            'Scuba Diving': 'Explore underwater worlds',
            'Island Hopping': 'Visit multiple tropical islands',
            'Houseboat Cruises': 'Floating accommodations on waterways',
            'Backwater Villages': 'Traditional communities along waterways',
            'Coconut Groves': 'Tropical palm plantations',
            'Traditional Fishing': 'Ancient fishing methods and culture',
            'Ayurvedic Centers': 'Traditional healing and wellness',
            'Mountain Climbing': 'Challenging peak ascents',
            'River Rafting': 'Thrilling water adventures',
            'Camping Sites': 'Outdoor accommodation experiences',
            'Trekking Routes': 'Multi-day hiking adventures',
            'Paragliding': 'Soar through mountain skies'
        };
        return descriptions[placeName] || 'Discover the unique charm of this local attraction';
    }

    // Get all cities for autocomplete
    getAllCities() {
        return Object.keys(this.indianCities).sort();
    }

    // Get cities by type
    getCitiesByType(type) {
        return Object.entries(this.indianCities)
            .filter(([city, data]) => data.type === type)
            .map(([city, data]) => city);
    }
}

// Export for use in other files
window.CityRecommendations = CityRecommendations;
