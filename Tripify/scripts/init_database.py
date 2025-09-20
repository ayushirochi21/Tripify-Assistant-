"""
Database Initialization Script
Populates the offline database with comprehensive India travel data
"""

import asyncio
import json
from pathlib import Path
import sys
sys.path.append(str(Path(__file__).parent.parent))

from backend.database.models import DatabaseManager
from loguru import logger

class DatabaseInitializer:
    """Initialize database with India travel data"""
    
    def __init__(self):
        self.db_manager = DatabaseManager()
        
    async def initialize_database(self):
        """Initialize complete database with travel data"""
        logger.info("🗄️ Initializing Tripify-AI Database...")
        
        # Create tables
        self.db_manager.create_tables()
        logger.info("✅ Database tables created")
        
        # Load all data
        await self._load_destinations()
        await self._load_cultural_info()
        await self._load_food_cuisine()
        await self._load_transportation()
        await self._load_accommodation()
        await self._load_emergency_contacts()
        
        logger.info("🎉 Database initialization completed!")
        
    async def _load_destinations(self):
        """Load comprehensive India destinations"""
        destinations_data = [
            # Rajasthan
            {
                "name": "Jaipur",
                "state": "Rajasthan",
                "latitude": 26.9124,
                "longitude": 75.7873,
                "category": "heritage",
                "description": "The Pink City, known for its magnificent palaces, forts, and vibrant culture. UNESCO World Heritage site with stunning Rajput architecture.",
                "best_season": ["october", "november", "december", "january", "february", "march"],
                "avg_cost_per_day": 3000,
                "duration_recommended": 3,
                "accessibility": "high",
                "cultural_significance": "Capital of Rajasthan, showcases Rajput heritage, traditional crafts, and royal architecture",
                "activities": ["palace_tours", "fort_visits", "shopping", "cultural_shows", "food_tours", "elephant_rides"]
            },
            {
                "name": "Udaipur",
                "state": "Rajasthan",
                "latitude": 24.5854,
                "longitude": 73.7125,
                "category": "heritage",
                "description": "City of Lakes, famous for its romantic palaces, serene lakes, and stunning architecture. Often called the Venice of the East.",
                "best_season": ["october", "november", "december", "january", "february"],
                "avg_cost_per_day": 4000,
                "duration_recommended": 2,
                "accessibility": "moderate",
                "cultural_significance": "Former capital of Mewar kingdom, showcases Rajput valor and architectural brilliance",
                "activities": ["lake_tours", "palace_visits", "boat_rides", "sunset_viewing", "art_galleries", "cultural_performances"]
            },
            {
                "name": "Jodhpur",
                "state": "Rajasthan",
                "latitude": 26.2389,
                "longitude": 73.0243,
                "category": "heritage",
                "description": "The Blue City, dominated by the magnificent Mehrangarh Fort. Known for its blue-painted houses and desert culture.",
                "best_season": ["october", "november", "december", "january", "february"],
                "avg_cost_per_day": 2800,
                "duration_recommended": 2,
                "accessibility": "moderate",
                "cultural_significance": "Gateway to Thar Desert, showcases Marwari culture and desert lifestyle",
                "activities": ["fort_exploration", "desert_safari", "zip_lining", "shopping", "heritage_walks"]
            },
            
            # Kerala
            {
                "name": "Alleppey",
                "state": "Kerala",
                "latitude": 9.4981,
                "longitude": 76.3388,
                "category": "backwaters",
                "description": "Venice of the East, famous for backwater cruises, houseboats, and coconut groves. Perfect for peaceful getaways.",
                "best_season": ["october", "november", "december", "january", "february"],
                "avg_cost_per_day": 5000,
                "duration_recommended": 2,
                "accessibility": "moderate",
                "cultural_significance": "Traditional Kerala backwater culture, coir industry, and sustainable tourism",
                "activities": ["houseboat_cruise", "backwater_tours", "village_visits", "ayurveda", "fishing", "bird_watching"]
            },
            {
                "name": "Munnar",
                "state": "Kerala",
                "latitude": 10.0889,
                "longitude": 77.0595,
                "category": "hill_station",
                "description": "Hill station famous for tea plantations, misty mountains, and cool climate. Paradise for nature lovers.",
                "best_season": ["september", "october", "november", "december", "january", "february", "march", "april"],
                "avg_cost_per_day": 3500,
                "duration_recommended": 3,
                "accessibility": "moderate",
                "cultural_significance": "Colonial tea plantation heritage, tribal culture, and biodiversity conservation",
                "activities": ["tea_plantation_tours", "trekking", "wildlife_spotting", "photography", "spice_gardens", "boating"]
            },
            {
                "name": "Kochi",
                "state": "Kerala",
                "latitude": 9.9312,
                "longitude": 76.2673,
                "category": "heritage",
                "description": "Queen of Arabian Sea, blend of colonial and traditional architecture. Major spice trading port with rich history.",
                "best_season": ["october", "november", "december", "january", "february", "march"],
                "avg_cost_per_day": 3800,
                "duration_recommended": 2,
                "accessibility": "high",
                "cultural_significance": "Spice trade history, colonial influences, Jewish heritage, and maritime culture",
                "activities": ["heritage_walks", "spice_market_tours", "chinese_fishing_nets", "kathakali_shows", "backwater_cruises"]
            },
            
            # Goa
            {
                "name": "North Goa",
                "state": "Goa",
                "latitude": 15.5937,
                "longitude": 73.7877,
                "category": "beach",
                "description": "Famous for vibrant beaches, nightlife, and Portuguese heritage. Popular party destination with beautiful coastline.",
                "best_season": ["november", "december", "january", "february", "march"],
                "avg_cost_per_day": 4500,
                "duration_recommended": 4,
                "accessibility": "high",
                "cultural_significance": "Portuguese colonial heritage, beach culture, and fusion of Indian-European traditions",
                "activities": ["beach_activities", "water_sports", "nightlife", "church_visits", "flea_markets", "casino_visits"]
            },
            {
                "name": "South Goa",
                "state": "Goa",
                "latitude": 15.2993,
                "longitude": 74.1240,
                "category": "beach",
                "description": "Quieter beaches, luxury resorts, and peaceful atmosphere. Perfect for relaxation and romantic getaways.",
                "best_season": ["november", "december", "january", "february", "march"],
                "avg_cost_per_day": 5500,
                "duration_recommended": 3,
                "accessibility": "high",
                "cultural_significance": "Traditional Goan village life, fishing communities, and serene coastal culture",
                "activities": ["beach_relaxation", "dolphin_watching", "spice_plantations", "heritage_tours", "ayurveda", "yoga"]
            },
            
            # Himachal Pradesh
            {
                "name": "Manali",
                "state": "Himachal Pradesh",
                "latitude": 32.2396,
                "longitude": 77.1887,
                "category": "hill_station",
                "description": "Popular hill station in Himalayas, known for adventure sports, apple orchards, and snow-capped peaks.",
                "best_season": ["march", "april", "may", "june", "october", "november"],
                "avg_cost_per_day": 3200,
                "duration_recommended": 4,
                "accessibility": "moderate",
                "cultural_significance": "Himalayan culture, Buddhist influences, and adventure tourism hub",
                "activities": ["trekking", "paragliding", "river_rafting", "skiing", "temple_visits", "shopping"]
            },
            {
                "name": "Shimla",
                "state": "Himachal Pradesh",
                "latitude": 31.1048,
                "longitude": 77.1734,
                "category": "hill_station",
                "description": "Former British summer capital, famous for colonial architecture, toy train, and pleasant climate.",
                "best_season": ["march", "april", "may", "june", "september", "october", "november"],
                "avg_cost_per_day": 3500,
                "duration_recommended": 3,
                "accessibility": "high",
                "cultural_significance": "British colonial heritage, hill station culture, and Himalayan foothills lifestyle",
                "activities": ["toy_train_ride", "mall_road_walk", "heritage_tours", "trekking", "shopping", "photography"]
            },
            
            # Tamil Nadu
            {
                "name": "Chennai",
                "state": "Tamil Nadu",
                "latitude": 13.0827,
                "longitude": 80.2707,
                "category": "metropolitan",
                "description": "Gateway to South India, known for temples, beaches, classical music, and Tamil culture.",
                "best_season": ["november", "december", "january", "february"],
                "avg_cost_per_day": 2800,
                "duration_recommended": 2,
                "accessibility": "high",
                "cultural_significance": "Tamil culture hub, classical arts center, and Dravidian heritage",
                "activities": ["temple_visits", "beach_walks", "cultural_performances", "shopping", "food_tours", "museum_visits"]
            },
            {
                "name": "Madurai",
                "state": "Tamil Nadu",
                "latitude": 9.9252,
                "longitude": 78.1198,
                "category": "heritage",
                "description": "Temple city famous for Meenakshi Temple, rich Tamil culture, and ancient history dating back 2500 years.",
                "best_season": ["october", "november", "december", "january", "february", "march"],
                "avg_cost_per_day": 2200,
                "duration_recommended": 2,
                "accessibility": "moderate",
                "cultural_significance": "Ancient Tamil city, temple architecture, and traditional South Indian culture",
                "activities": ["temple_tours", "heritage_walks", "cultural_shows", "shopping", "food_exploration"]
            }
        ]
        
        for dest_data in destinations_data:
            self.db_manager.add_destination(dest_data)
        
        logger.info(f"📍 Loaded {len(destinations_data)} destinations")
    
    async def _load_cultural_info(self):
        """Load cultural information"""
        cultural_data = [
            {
                "title": "Diwali - Festival of Lights",
                "content": "Diwali is the most important Hindu festival celebrated across India. Houses are decorated with diyas (oil lamps), rangoli patterns, and lights. People exchange sweets, gifts, and burst fireworks. The festival symbolizes victory of light over darkness and good over evil.",
                "region": "All India",
                "category": "festival",
                "season": "autumn",
                "religion": "Hindu",
                "language": "Hindi",
                "metadata": {"duration": "5 days", "lunar_month": "Kartik", "significance": "victory_of_good"}
            },
            {
                "title": "Namaste - Traditional Greeting",
                "content": "Namaste is performed by joining both palms together in front of the chest and bowing slightly. It means 'I bow to the divine in you' and is used as both greeting and farewell. Appropriate in all situations and shows respect.",
                "region": "All India",
                "category": "etiquette",
                "season": "all",
                "religion": "universal",
                "language": "Sanskrit",
                "metadata": {"gesture": "palms_together", "meaning": "respect", "usage": "universal"}
            },
            {
                "title": "Holi - Festival of Colors",
                "content": "Holi celebrates the arrival of spring and victory of good over evil. People throw colored powder and water at each other, dance, and feast. Celebrated with great enthusiasm in North India, especially in Mathura and Vrindavan.",
                "region": "North India",
                "category": "festival",
                "season": "spring",
                "religion": "Hindu",
                "language": "Hindi",
                "metadata": {"colors": "gulal", "food": "gujiya", "significance": "spring_arrival"}
            },
            {
                "title": "Temple Etiquette",
                "content": "Remove shoes before entering temples. Dress modestly covering shoulders and legs. Don't point feet towards deities. Photography may be restricted. Maintain silence and respect. Some temples don't allow leather items inside.",
                "region": "All India",
                "category": "etiquette",
                "season": "all",
                "religion": "Hindu",
                "language": "universal",
                "metadata": {"dress_code": "modest", "footwear": "remove", "behavior": "respectful"}
            },
            {
                "title": "Eid Celebrations",
                "content": "Eid ul-Fitr marks end of Ramadan fasting. Muslims gather for special prayers, exchange gifts, and share festive meals. Eid ul-Adha commemorates Ibrahim's sacrifice. Both festivals emphasize charity, community, and spiritual reflection.",
                "region": "All India",
                "category": "festival",
                "season": "varies",
                "religion": "Islam",
                "language": "Urdu",
                "metadata": {"types": ["Eid_ul_Fitr", "Eid_ul_Adha"], "practices": ["prayer", "charity", "feasting"]}
            }
        ]
        
        for cultural_item in cultural_data:
            self.db_manager.add_cultural_info(cultural_item)
        
        logger.info(f"🎭 Loaded {len(cultural_data)} cultural information items")
    
    async def _load_food_cuisine(self):
        """Load food and cuisine data"""
        # This would be implemented with comprehensive food data
        logger.info("🍛 Food and cuisine data loading placeholder")
    
    async def _load_transportation(self):
        """Load transportation data"""
        # This would be implemented with transportation routes
        logger.info("🚂 Transportation data loading placeholder")
    
    async def _load_accommodation(self):
        """Load accommodation data"""
        # This would be implemented with accommodation options
        logger.info("🏨 Accommodation data loading placeholder")
    
    async def _load_emergency_contacts(self):
        """Load emergency contacts"""
        emergency_data = [
            {
                "location": "All India",
                "contact_type": "police",
                "name": "Police Emergency",
                "phone": "100",
                "address": "Nationwide",
                "coordinates": None,
                "available_24x7": True
            },
            {
                "location": "All India",
                "contact_type": "ambulance",
                "name": "Medical Emergency",
                "phone": "108",
                "address": "Nationwide",
                "coordinates": None,
                "available_24x7": True
            },
            {
                "location": "All India",
                "contact_type": "fire",
                "name": "Fire Emergency",
                "phone": "101",
                "address": "Nationwide",
                "coordinates": None,
                "available_24x7": True
            },
            {
                "location": "All India",
                "contact_type": "tourist_helpline",
                "name": "Tourist Helpline",
                "phone": "1363",
                "address": "Ministry of Tourism",
                "coordinates": None,
                "available_24x7": True
            }
        ]
        
        self.db_manager.add_emergency_contacts(emergency_data)
        logger.info(f"🚨 Loaded {len(emergency_data)} emergency contacts")

async def main():
    """Main initialization function"""
    initializer = DatabaseInitializer()
    await initializer.initialize_database()
    
    # Print database stats
    stats = initializer.db_manager.get_database_stats()
    logger.info(f"📊 Database Statistics: {stats}")

if __name__ == "__main__":
    asyncio.run(main())
