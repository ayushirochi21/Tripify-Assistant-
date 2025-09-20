# Tripify-AI: Intelligent Travel Assistant for Bharat 🇮🇳

## Overview
Tripify-AI is an offline-first intelligent travel assistant specifically designed for India (Bharat). It provides personalized travel recommendations, interactive maps, safety ratings, and enhanced destination search functionality, making it perfect for travelers exploring India's diverse destinations.

## 🌟 Key Features

### 🔍 Enhanced Destination Search
- **Interactive Maps**: Real-time mapping with Leaflet.js integration
- **Safety Ratings**: Visual safety meters with color-coded indicators
- **Attraction Markers**: Custom emoji markers for different attraction types
- **Real Coordinates**: Accurate GPS locations for cities and attractions
- **Responsive Design**: Works seamlessly on all devices

### 🗺️ Interactive Mapping
- **City Center Markers**: 🏙️ Main city location indicators
- **Attraction Types**: Custom emojis (🏛️ Historical, 🗿 Monuments, 🕌 Religious, 🏖️ Beaches)
- **Popup Information**: Detailed attraction info with ratings and descriptions
- **Auto-Fit Views**: Maps automatically adjust to show all attractions
- **Professional Mapping**: Powered by Leaflet.js and OpenStreetMap

### 🛡️ Safety & Information
- **Enhanced Safety Meter**: Gradient backgrounds with shimmer animations
- **Color-Coded Ratings**: Green (80-100), Yellow (70-79), Red (60-69)
- **Weather Information**: Current temperature and conditions
- **Cultural Context**: India-specific travel insights

### 📱 Modern Web Experience
- **Progressive Web App**: Offline capabilities and app-like experience
- **Mobile Responsive**: Mobile-first design approach
- **Fast Loading**: Optimized performance and caching
- **Modern UI**: Beautiful gradients and smooth animations

## 🏗️ Technical Stack

### Frontend Technologies
- **HTML5/CSS3**: Modern web standards with semantic markup
- **JavaScript (ES6+)**: Modern JavaScript with async/await and modules
- **Leaflet.js**: Professional interactive mapping library
- **Material Icons**: Google's icon system for consistent UI
- **Google Fonts**: Typography optimization with Poppins font
- **CSS Grid/Flexbox**: Advanced responsive layout systems

### Backend Stack (Available)
- **Python 3.8+**: Core programming language
- **FastAPI**: High-performance web framework
- **SQLite**: Lightweight database for data persistence
- **AI/ML Integration**: Sentence transformers and DialoGPT models
- **Voice Processing**: Hindi/English speech recognition and TTS

### Architecture & Design
- **Offline-First**: Core functionality works without internet
- **Component-Based**: Modular JavaScript architecture
- **RESTful Design**: Standard HTTP methods and status codes
- **Progressive Enhancement**: Works on all browsers and devices

## 📁 Project Structure

```
Tripify/
├── website/                    # Main website files
│   ├── assets/                # CSS, JS, and media files
│   │   ├── css/              # Stylesheets
│   │   └── js/               # JavaScript modules
│   ├── index.html            # Main landing page
│   ├── destination-search.html # Enhanced search with maps
│   ├── trip-planner.html     # AI trip planning
│   ├── voice-assistant.html  # Voice navigation
│   └── cultural-guide.html   # Cultural insights
├── backend/                   # Backend API and AI services
│   ├── ai_engine/            # AI inference and models
│   ├── api/                  # FastAPI routes
│   ├── database/             # Database models
│   ├── rag_system/           # Knowledge retrieval
│   ├── trip_planner/         # Itinerary planning
│   └── voice_engine/         # Voice processing
├── frontend/                 # React-based alternative
├── scripts/                  # Utility scripts
├── main.py                   # Backend server entry
├── requirements.txt          # Python dependencies
├── netlify.toml             # Deployment configuration
├── .gitignore               # Git ignore rules
└── README.md                # This file
```

## 🚀 Getting Started

### Quick Start (Website Only)
1. **Download the project**
   ```bash
   git clone https://github.com/yourusername/tripify-ai.git
   cd tripify-ai
   ```

2. **Open in browser**
   - Open `website/index.html` in any modern web browser
   - All features work immediately (search, maps, safety ratings)

### Full Stack Setup
1. **Set up Python environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Initialize database**
   ```bash
   python scripts/init_database.py
   ```

3. **Start backend server**
   ```bash
   python main.py
   ```

4. **Access application**
   - Website: `website/index.html`
   - API: `http://localhost:8000`

## 🎯 Available Destinations

### Currently Supported Cities
- **Delhi** - Historical monuments (Red Fort, India Gate, Lotus Temple, Qutub Minar)
- **Mumbai** - Coastal attractions (Gateway of India, Marine Drive, Elephanta Caves)
- **Goa** - Beaches and heritage (Baga Beach, Basilica, Dudhsagar Falls)
- **Jaipur** - Royal palaces (Hawa Mahal, Amber Fort, City Palace)
- **Kerala** - Natural beauty (Backwaters, Tea Gardens, Wildlife Sanctuary)

### Features per Destination
- **Safety Ratings**: 70-90/100 with visual indicators
- **Weather Info**: Current temperature and conditions
- **Top Attractions**: 4 attractions per city with ratings
- **Interactive Maps**: Real GPS coordinates and markers
- **Cultural Context**: Local insights and recommendations

## 🌐 Deployment Options

### Static Hosting (Recommended)
- **Netlify**: Drag & drop `website` folder to netlify.com/drop
- **GitHub Pages**: Push to repository, enable Pages
- **Vercel**: Connect repository for instant deployment

### Local Sharing
- **OneDrive/Google Drive**: Share project folder
- **Zip File**: Compress and email to team members
- **Local Network**: Serve files with Python `http.server`

## 🎨 UI/UX Features

### Visual Design
- **Gradient Backgrounds**: Beautiful orange-to-yellow gradients
- **Smooth Animations**: Hover effects and transitions
- **Color-Coded Safety**: Visual safety level indicators
- **Interactive Elements**: Responsive buttons and cards

### User Experience
- **Search Functionality**: Enter key and button support
- **Quick Access**: Popular destination buttons
- **Mobile Optimized**: Touch-friendly interface
- **Accessibility**: Screen reader compatible

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Make changes and test thoroughly
4. Submit pull request with detailed description

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Leaflet.js**: For interactive mapping capabilities
- **OpenStreetMap**: For map data and tiles
- **Material Design**: For icon system
- **Google Fonts**: For typography
- **Indian Tourism**: For destination information

## 📞 Support

- **Issues**: Create GitHub issues for bugs/features
- **Documentation**: Check project wiki
- **Email**: Contact for additional support

## 🗺️ Roadmap

- [ ] Add more Indian cities and destinations
- [ ] Real-time weather API integration
- [ ] User reviews and ratings system
- [ ] Offline map downloads
- [ ] Social sharing features
- [ ] Multi-language support (Hindi, Tamil, Bengali)

---

**Made with ❤️ for exploring incredible India** 🇮🇳

## 🔗 Live Demo
[View Live Demo](https://tripify-ai-search.netlify.app) (Coming Soon)
