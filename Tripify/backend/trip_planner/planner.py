"""
Intelligent Trip Planner for Personalized Travel Recommendations
Handles itinerary generation, optimization, and real-time suggestions
"""

from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
import json
import asyncio
from loguru import logger
from dataclasses import dataclass
import numpy as np


@dataclass
class TravelPreferences:
    """User travel preferences"""
    budget_range: str  # 'budget', 'moderate', 'luxury'
    travel_style: str  # 'adventure', 'cultural', 'relaxation', 'business'
    interests: List[str]  # ['food', 'history', 'nature', 'shopping', etc.]
    accommodation_type: str  # 'hotel', 'homestay', 'hostel', 'resort'
    group_size: int
    duration: int  # days
    mobility: str  # 'high', 'moderate', 'low'
    dietary_restrictions: List[str]
    languages: List[str]


@dataclass
class Destination:
    """Travel destination information"""
    name: str
    state: str
    coordinates: Tuple[float, float]
    category: str  # 'heritage', 'nature', 'beach', 'hill_station', etc.
    best_season: List[str]
    avg_cost_per_day: int
    duration_recommended: int  # days
    accessibility: str
    cultural_significance: str
    activities: List[str]


@dataclass
class Itinerary:
    """Complete travel itinerary"""
    id: str
    title: str
    destinations: List[Destination]
    total_duration: int
    estimated_cost: int
    daily_schedule: List[Dict[str, Any]]
    transportation: List[Dict[str, Any]]
    accommodation: List[Dict[str, Any]]
    cultural_notes: List[str]
    emergency_contacts: List[Dict[str, Any]]
    offline_maps: List[str]


class TripPlanner:
    """AI-powered trip planning engine"""
    
    def __init__(self):
        self.destinations_db = {}
        self.cultural_calendar = {}
        self.transportation_network = {}
        self.initialized = False
        
    async def initialize(self):
        """Initialize trip planner with India travel data"""
        try:
            logger.info("🗺️ Initializing Trip Planner...")
            
            # Load destinations database
            await self._load_destinations_database()
            
            # Load cultural calendar
            await self._load_cultural_calendar()
            
            # Load transportation network
            await self._load_transportation_data()
            
            self.initialized = True
            logger.info("✅ Trip Planner initialized successfully!")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize trip planner: {e}")
            raise
    
    async def _load_destinations_database(self):
        """Load comprehensive India destinations database"""
        # Sample destinations data - in production, this would be loaded from a comprehensive database
        destinations_data = {
            "rajasthan": {
                "jaipur": Destination(
                    name="Jaipur",
                    state="Rajasthan",
                    coordinates=(26.9124, 75.7873),
                    category="heritage",
                    best_season=["october", "november", "december", "january", "february", "march"],
                    avg_cost_per_day=3000,
                    duration_recommended=3,
                    accessibility="high",
                    cultural_significance="Pink City, Rajput heritage, traditional crafts",
                    activities=["palace_tours", "fort_visits", "shopping", "cultural_shows", "food_tours"]
                ),
                "udaipur": Destination(
                    name="Udaipur",
                    state="Rajasthan",
                    coordinates=(24.5854, 73.7125),
                    category="heritage",
                    best_season=["october", "november", "december", "january", "february"],
                    avg_cost_per_day=4000,
                    duration_recommended=2,
                    accessibility="moderate",
                    cultural_significance="City of Lakes, Mewar dynasty, romantic architecture",
                    activities=["lake_tours", "palace_visits", "boat_rides", "sunset_viewing", "art_galleries"]
                )
            },
            "kerala": {
                "alleppey": Destination(
                    name="Alleppey",
                    state="Kerala",
                    coordinates=(9.4981, 76.3388),
                    category="backwaters",
                    best_season=["october", "november", "december", "january", "february"],
                    avg_cost_per_day=5000,
                    duration_recommended=2,
                    accessibility="moderate",
                    cultural_significance="Backwater cruises, coconut groves, traditional houseboats",
                    activities=["houseboat_cruise", "backwater_tours", "village_visits", "ayurveda", "fishing"]
                ),
                "munnar": Destination(
                    name="Munnar",
                    state="Kerala",
                    coordinates=(10.0889, 77.0595),
                    category="hill_station",
                    best_season=["september", "october", "november", "december", "january", "february", "march", "april"],
                    avg_cost_per_day=3500,
                    duration_recommended=3,
                    accessibility="moderate",
                    cultural_significance="Tea plantations, colonial history, biodiversity",
                    activities=["tea_plantation_tours", "trekking", "wildlife_spotting", "photography", "spice_gardens"]
                )
            },
            "goa": {
                "north_goa": Destination(
                    name="North Goa",
                    state="Goa",
                    coordinates=(15.5937, 73.7877),
                    category="beach",
                    best_season=["november", "december", "january", "february", "march"],
                    avg_cost_per_day=4500,
                    duration_recommended=4,
                    accessibility="high",
                    cultural_significance="Portuguese heritage, beach culture, nightlife",
                    activities=["beach_activities", "water_sports", "nightlife", "church_visits", "flea_markets"]
                )
            }
        }
        
        self.destinations_db = destinations_data
        logger.info(f"📍 Loaded {sum(len(state_dests) for state_dests in destinations_data.values())} destinations")
    
    async def _load_cultural_calendar(self):
        """Load Indian cultural calendar and festivals"""
        cultural_events = {
            "january": [
                {"name": "Makar Sankranti", "date": "14", "regions": ["all"], "significance": "Kite flying festival"},
                {"name": "Republic Day", "date": "26", "regions": ["all"], "significance": "National holiday"}
            ],
            "march": [
                {"name": "Holi", "date": "variable", "regions": ["north", "west"], "significance": "Festival of colors"}
            ],
            "october": [
                {"name": "Dussehra", "date": "variable", "regions": ["all"], "significance": "Victory of good over evil"}
            ],
            "november": [
                {"name": "Diwali", "date": "variable", "regions": ["all"], "significance": "Festival of lights"}
            ]
        }
        
        self.cultural_calendar = cultural_events
        logger.info("📅 Cultural calendar loaded")
    
    async def _load_transportation_data(self):
        """Load transportation network data"""
        # Simplified transportation network
        self.transportation_network = {
            "flights": {
                "major_airports": ["DEL", "BOM", "BLR", "MAA", "CCU", "HYD", "AMD", "COK"],
                "connectivity": "high"
            },
            "trains": {
                "network": "extensive",
                "booking": "advance_required",
                "classes": ["sleeper", "3ac", "2ac", "1ac"]
            },
            "buses": {
                "coverage": "comprehensive",
                "types": ["government", "private", "luxury"]
            }
        }
        logger.info("🚂 Transportation data loaded")
    
    async def create_personalized_itinerary(
        self, 
        preferences: TravelPreferences,
        start_location: str,
        ai_engine=None,
        rag_engine=None
    ) -> Itinerary:
        """Create a personalized travel itinerary"""
        try:
            logger.info(f"🎯 Creating personalized itinerary for {preferences.duration} days")
            
            # Find suitable destinations based on preferences
            suitable_destinations = await self._find_suitable_destinations(preferences)
            
            # Optimize route and timing
            optimized_route = await self._optimize_route(
                suitable_destinations, 
                preferences, 
                start_location
            )
            
            # Generate daily schedule
            daily_schedule = await self._generate_daily_schedule(
                optimized_route, 
                preferences
            )
            
            # Calculate costs
            estimated_cost = await self._calculate_trip_cost(
                optimized_route, 
                preferences
            )
            
            # Get cultural insights
            cultural_notes = await self._get_cultural_insights(
                optimized_route, 
                rag_engine
            )
            
            # Create itinerary
            itinerary = Itinerary(
                id=f"trip_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                title=f"{preferences.duration}-Day {preferences.travel_style.title()} Trip",
                destinations=optimized_route,
                total_duration=preferences.duration,
                estimated_cost=estimated_cost,
                daily_schedule=daily_schedule,
                transportation=await self._plan_transportation(optimized_route),
                accommodation=await self._suggest_accommodation(optimized_route, preferences),
                cultural_notes=cultural_notes,
                emergency_contacts=await self._get_emergency_contacts(optimized_route),
                offline_maps=[dest.name for dest in optimized_route]
            )
            
            logger.info(f"✅ Created itinerary with {len(optimized_route)} destinations")
            return itinerary
            
        except Exception as e:
            logger.error(f"Error creating itinerary: {e}")
            raise
    
    async def _find_suitable_destinations(
        self, 
        preferences: TravelPreferences
    ) -> List[Destination]:
        """Find destinations matching user preferences"""
        suitable_destinations = []
        
        # Get current month for seasonal filtering
        current_month = datetime.now().strftime("%B").lower()
        
        for state, destinations in self.destinations_db.items():
            for dest_name, destination in destinations.items():
                score = 0
                
                # Season compatibility
                if current_month in destination.best_season:
                    score += 3
                
                # Budget compatibility
                if preferences.budget_range == "budget" and destination.avg_cost_per_day <= 3000:
                    score += 2
                elif preferences.budget_range == "moderate" and 3000 <= destination.avg_cost_per_day <= 6000:
                    score += 2
                elif preferences.budget_range == "luxury" and destination.avg_cost_per_day >= 5000:
                    score += 2
                
                # Interest matching
                for interest in preferences.interests:
                    if interest in destination.activities or interest in destination.category:
                        score += 1
                
                # Travel style matching
                if preferences.travel_style == "cultural" and destination.category in ["heritage", "cultural"]:
                    score += 2
                elif preferences.travel_style == "adventure" and "trekking" in destination.activities:
                    score += 2
                elif preferences.travel_style == "relaxation" and destination.category in ["beach", "hill_station"]:
                    score += 2
                
                if score >= 3:  # Minimum threshold
                    suitable_destinations.append((destination, score))
        
        # Sort by score and return top destinations
        suitable_destinations.sort(key=lambda x: x[1], reverse=True)
        return [dest[0] for dest in suitable_destinations[:10]]
    
    async def _optimize_route(
        self, 
        destinations: List[Destination], 
        preferences: TravelPreferences,
        start_location: str
    ) -> List[Destination]:
        """Optimize travel route for minimal travel time and maximum experience"""
        if not destinations:
            return []
        
        # Simple optimization based on geographical proximity and duration
        # In production, this would use more sophisticated algorithms
        
        total_days_available = preferences.duration
        selected_destinations = []
        days_used = 0
        
        # Start with highest-scored destinations
        for destination in destinations:
            if days_used + destination.duration_recommended <= total_days_available:
                selected_destinations.append(destination)
                days_used += destination.duration_recommended
                
                if days_used >= total_days_available * 0.8:  # Use 80% of available time
                    break
        
        return selected_destinations
    
    async def _generate_daily_schedule(
        self, 
        destinations: List[Destination], 
        preferences: TravelPreferences
    ) -> List[Dict[str, Any]]:
        """Generate detailed daily schedule"""
        daily_schedule = []
        current_day = 1
        
        for destination in destinations:
            for day in range(destination.duration_recommended):
                schedule = {
                    "day": current_day,
                    "destination": destination.name,
                    "morning": self._get_morning_activities(destination, preferences),
                    "afternoon": self._get_afternoon_activities(destination, preferences),
                    "evening": self._get_evening_activities(destination, preferences),
                    "meals": self._suggest_meals(destination),
                    "cultural_tips": self._get_daily_cultural_tips(destination)
                }
                daily_schedule.append(schedule)
                current_day += 1
        
        return daily_schedule
    
    def _get_morning_activities(self, destination: Destination, preferences: TravelPreferences) -> List[str]:
        """Get morning activity suggestions"""
        morning_activities = []
        
        if "heritage" in destination.category:
            morning_activities.extend(["Visit historical monuments", "Guided heritage walk"])
        if "nature" in destination.category:
            morning_activities.extend(["Nature walk", "Bird watching", "Photography"])
        if "beach" in destination.category:
            morning_activities.extend(["Beach walk", "Water sports", "Sunrise viewing"])
            
        return morning_activities[:2]  # Limit to 2 activities
    
    def _get_afternoon_activities(self, destination: Destination, preferences: TravelPreferences) -> List[str]:
        """Get afternoon activity suggestions"""
        afternoon_activities = []
        
        if "shopping" in preferences.interests:
            afternoon_activities.append("Local market exploration")
        if "food" in preferences.interests:
            afternoon_activities.append("Food tour and cooking class")
        if "cultural" in preferences.travel_style:
            afternoon_activities.append("Cultural center visit")
            
        return afternoon_activities[:2]
    
    def _get_evening_activities(self, destination: Destination, preferences: TravelPreferences) -> List[str]:
        """Get evening activity suggestions"""
        return ["Sunset viewing", "Local cultural performance", "Traditional dinner"][:2]
    
    def _suggest_meals(self, destination: Destination) -> Dict[str, str]:
        """Suggest local meals"""
        return {
            "breakfast": f"Traditional {destination.state} breakfast",
            "lunch": f"Local {destination.name} specialties",
            "dinner": f"Regional {destination.state} cuisine"
        }
    
    def _get_daily_cultural_tips(self, destination: Destination) -> List[str]:
        """Get cultural tips for the day"""
        return [
            f"Respect local customs in {destination.name}",
            f"Learn basic greetings in local language",
            f"Dress modestly when visiting religious sites"
        ]
    
    async def _calculate_trip_cost(
        self, 
        destinations: List[Destination], 
        preferences: TravelPreferences
    ) -> int:
        """Calculate estimated trip cost"""
        total_cost = 0
        
        for destination in destinations:
            daily_cost = destination.avg_cost_per_day
            
            # Adjust based on preferences
            if preferences.budget_range == "luxury":
                daily_cost *= 1.5
            elif preferences.budget_range == "budget":
                daily_cost *= 0.7
            
            # Add accommodation cost
            if preferences.accommodation_type == "luxury":
                daily_cost += 3000
            elif preferences.accommodation_type == "moderate":
                daily_cost += 1500
            else:
                daily_cost += 800
            
            total_cost += daily_cost * destination.duration_recommended
        
        # Add transportation cost (simplified)
        total_cost += len(destinations) * 2000
        
        return int(total_cost)
    
    async def _get_cultural_insights(
        self, 
        destinations: List[Destination], 
        rag_engine=None
    ) -> List[str]:
        """Get cultural insights for destinations"""
        insights = []
        
        for destination in destinations:
            insights.append(f"Cultural significance of {destination.name}: {destination.cultural_significance}")
            
            # Get additional insights from RAG if available
            if rag_engine:
                try:
                    cultural_context = await rag_engine.get_cultural_context(destination.name)
                    for context in cultural_context[:2]:  # Limit to 2 insights per destination
                        insights.append(context['content'][:200] + "...")
                except:
                    pass
        
        return insights
    
    async def _plan_transportation(self, destinations: List[Destination]) -> List[Dict[str, Any]]:
        """Plan transportation between destinations"""
        transportation_plan = []
        
        for i in range(len(destinations) - 1):
            current = destinations[i]
            next_dest = destinations[i + 1]
            
            # Simple transportation suggestion
            transport = {
                "from": current.name,
                "to": next_dest.name,
                "recommended_mode": "train",  # Default for India
                "estimated_time": "4-8 hours",
                "booking_tips": "Book in advance, especially during peak season"
            }
            transportation_plan.append(transport)
        
        return transportation_plan
    
    async def _suggest_accommodation(
        self, 
        destinations: List[Destination], 
        preferences: TravelPreferences
    ) -> List[Dict[str, Any]]:
        """Suggest accommodation for each destination"""
        accommodations = []
        
        for destination in destinations:
            accommodation = {
                "destination": destination.name,
                "type": preferences.accommodation_type,
                "suggestions": self._get_accommodation_suggestions(destination, preferences),
                "booking_tips": "Book in advance, check reviews, verify amenities"
            }
            accommodations.append(accommodation)
        
        return accommodations
    
    def _get_accommodation_suggestions(
        self, 
        destination: Destination, 
        preferences: TravelPreferences
    ) -> List[str]:
        """Get specific accommodation suggestions"""
        suggestions = []
        
        if preferences.accommodation_type == "heritage":
            suggestions.append(f"Heritage hotel in {destination.name}")
        elif preferences.accommodation_type == "homestay":
            suggestions.append(f"Local family homestay in {destination.name}")
        else:
            suggestions.append(f"Well-rated hotel in {destination.name}")
        
        return suggestions
    
    async def _get_emergency_contacts(self, destinations: List[Destination]) -> List[Dict[str, Any]]:
        """Get emergency contacts for destinations"""
        contacts = []
        
        for destination in destinations:
            contact = {
                "destination": destination.name,
                "police": "100",
                "ambulance": "108",
                "fire": "101",
                "tourist_helpline": "1363",
                "local_hospital": f"Search for hospitals in {destination.name}",
                "embassy": "Contact nearest embassy if international traveler"
            }
            contacts.append(contact)
        
        return contacts
    
    async def get_real_time_suggestions(
        self, 
        current_location: str, 
        user_preferences: TravelPreferences,
        current_itinerary: Optional[Itinerary] = None
    ) -> List[Dict[str, Any]]:
        """Get real-time suggestions based on current location"""
        suggestions = []
        
        try:
            # Weather-based suggestions
            suggestions.append({
                "type": "weather",
                "suggestion": "Check local weather and dress accordingly",
                "priority": "high"
            })
            
            # Cultural event suggestions
            current_month = datetime.now().strftime("%B").lower()
            if current_month in self.cultural_calendar:
                for event in self.cultural_calendar[current_month]:
                    suggestions.append({
                        "type": "cultural_event",
                        "suggestion": f"Experience {event['name']} - {event['significance']}",
                        "priority": "medium"
                    })
            
            # Local food suggestions
            suggestions.append({
                "type": "food",
                "suggestion": f"Try local specialties in {current_location}",
                "priority": "medium"
            })
            
            return suggestions
            
        except Exception as e:
            logger.error(f"Error getting real-time suggestions: {e}")
            return []
    
    def get_planner_stats(self) -> Dict[str, Any]:
        """Get trip planner statistics"""
        total_destinations = sum(len(state_dests) for state_dests in self.destinations_db.values())
        
        return {
            "total_destinations": total_destinations,
            "states_covered": len(self.destinations_db),
            "cultural_events": sum(len(events) for events in self.cultural_calendar.values()),
            "initialized": self.initialized
        }
