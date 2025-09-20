"""
Database Models for Offline Data Storage
SQLite-based models for offline travel data persistence
"""

from sqlalchemy import create_engine, Column, Integer, String, Text, Float, DateTime, Boolean, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
from typing import Dict, Any, List, Optional
import json
import sqlite3
from pathlib import Path

Base = declarative_base()

class Destination(Base):
    """Destination model for offline storage"""
    __tablename__ = "destinations"
    
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    state = Column(String(100), nullable=False)
    latitude = Column(Float)
    longitude = Column(Float)
    category = Column(String(50))  # heritage, nature, beach, etc.
    description = Column(Text)
    best_season = Column(JSON)  # List of months
    avg_cost_per_day = Column(Integer)
    duration_recommended = Column(Integer)
    accessibility = Column(String(20))
    cultural_significance = Column(Text)
    activities = Column(JSON)  # List of activities
    images = Column(JSON)  # List of image URLs
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class CulturalInfo(Base):
    """Cultural information model"""
    __tablename__ = "cultural_info"
    
    id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    region = Column(String(100))
    category = Column(String(50))  # festival, tradition, etiquette, etc.
    season = Column(String(20))
    religion = Column(String(50))
    language = Column(String(20))
    metadata = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

class FoodCuisine(Base):
    """Food and cuisine information"""
    __tablename__ = "food_cuisine"
    
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    region = Column(String(100))
    type = Column(String(50))  # dish, cuisine, restaurant
    ingredients = Column(JSON)
    dietary_info = Column(JSON)  # vegetarian, vegan, etc.
    spice_level = Column(String(20))
    price_range = Column(String(20))
    availability = Column(JSON)  # seasons, regions
    created_at = Column(DateTime, default=datetime.utcnow)

class Transportation(Base):
    """Transportation information"""
    __tablename__ = "transportation"
    
    id = Column(Integer, primary_key=True)
    from_location = Column(String(200), nullable=False)
    to_location = Column(String(200), nullable=False)
    mode = Column(String(50))  # train, bus, flight, etc.
    duration = Column(String(50))
    cost_range = Column(String(50))
    frequency = Column(String(100))
    booking_info = Column(Text)
    tips = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class Accommodation(Base):
    """Accommodation information"""
    __tablename__ = "accommodation"
    
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    location = Column(String(200), nullable=False)
    type = Column(String(50))  # hotel, homestay, hostel, etc.
    price_range = Column(String(50))
    amenities = Column(JSON)
    contact_info = Column(JSON)
    rating = Column(Float)
    description = Column(Text)
    booking_platforms = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

class UserProfile(Base):
    """User profile for personalization"""
    __tablename__ = "user_profiles"
    
    id = Column(Integer, primary_key=True)
    user_id = Column(String(100), unique=True, nullable=False)
    name = Column(String(200))
    preferences = Column(JSON)  # Travel preferences
    travel_history = Column(JSON)  # Past trips
    interests = Column(JSON)
    budget_range = Column(String(20))
    languages = Column(JSON)
    accessibility_needs = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class TripItinerary(Base):
    """Saved trip itineraries"""
    __tablename__ = "trip_itineraries"
    
    id = Column(Integer, primary_key=True)
    itinerary_id = Column(String(100), unique=True, nullable=False)
    user_id = Column(String(100))
    title = Column(String(200), nullable=False)
    destinations = Column(JSON)
    duration = Column(Integer)
    estimated_cost = Column(Integer)
    daily_schedule = Column(JSON)
    transportation_plan = Column(JSON)
    accommodation_plan = Column(JSON)
    cultural_notes = Column(JSON)
    status = Column(String(20), default="draft")  # draft, active, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class OfflineCache(Base):
    """Cache for offline data"""
    __tablename__ = "offline_cache"
    
    id = Column(Integer, primary_key=True)
    cache_key = Column(String(200), unique=True, nullable=False)
    data = Column(JSON)
    category = Column(String(50))
    expires_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)

class EmergencyContact(Base):
    """Emergency contacts by location"""
    __tablename__ = "emergency_contacts"
    
    id = Column(Integer, primary_key=True)
    location = Column(String(200), nullable=False)
    contact_type = Column(String(50))  # police, hospital, etc.
    name = Column(String(200))
    phone = Column(String(20))
    address = Column(Text)
    coordinates = Column(JSON)
    available_24x7 = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class DatabaseManager:
    """Database manager for offline operations"""
    
    def __init__(self, db_path: str = "data/tripify.db"):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        
        self.engine = create_engine(f"sqlite:///{self.db_path}", echo=False)
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        
    def create_tables(self):
        """Create all database tables"""
        Base.metadata.create_all(bind=self.engine)
        
    def get_session(self) -> Session:
        """Get database session"""
        return self.SessionLocal()
    
    def add_destination(self, destination_data: Dict[str, Any]) -> int:
        """Add destination to database"""
        with self.get_session() as session:
            destination = Destination(**destination_data)
            session.add(destination)
            session.commit()
            return destination.id
    
    def get_destinations(
        self, 
        state: Optional[str] = None, 
        category: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """Get destinations with optional filters"""
        with self.get_session() as session:
            query = session.query(Destination)
            
            if state:
                query = query.filter(Destination.state.ilike(f"%{state}%"))
            if category:
                query = query.filter(Destination.category == category)
            
            destinations = query.limit(limit).all()
            
            return [
                {
                    "id": dest.id,
                    "name": dest.name,
                    "state": dest.state,
                    "category": dest.category,
                    "description": dest.description,
                    "coordinates": [dest.latitude, dest.longitude] if dest.latitude else None,
                    "best_season": dest.best_season,
                    "avg_cost_per_day": dest.avg_cost_per_day,
                    "activities": dest.activities
                }
                for dest in destinations
            ]
    
    def add_cultural_info(self, cultural_data: Dict[str, Any]) -> int:
        """Add cultural information"""
        with self.get_session() as session:
            cultural_info = CulturalInfo(**cultural_data)
            session.add(cultural_info)
            session.commit()
            return cultural_info.id
    
    def get_cultural_info(self, region: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get cultural information"""
        with self.get_session() as session:
            query = session.query(CulturalInfo)
            
            if region:
                query = query.filter(CulturalInfo.region.ilike(f"%{region}%"))
            
            cultural_info = query.all()
            
            return [
                {
                    "id": info.id,
                    "title": info.title,
                    "content": info.content,
                    "region": info.region,
                    "category": info.category,
                    "metadata": info.metadata
                }
                for info in cultural_info
            ]
    
    def save_user_profile(self, user_data: Dict[str, Any]) -> str:
        """Save or update user profile"""
        with self.get_session() as session:
            user_id = user_data.get("user_id")
            
            # Check if user exists
            existing_user = session.query(UserProfile).filter(
                UserProfile.user_id == user_id
            ).first()
            
            if existing_user:
                # Update existing user
                for key, value in user_data.items():
                    if hasattr(existing_user, key):
                        setattr(existing_user, key, value)
                existing_user.updated_at = datetime.utcnow()
            else:
                # Create new user
                user_profile = UserProfile(**user_data)
                session.add(user_profile)
            
            session.commit()
            return user_id
    
    def get_user_profile(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user profile"""
        with self.get_session() as session:
            user = session.query(UserProfile).filter(
                UserProfile.user_id == user_id
            ).first()
            
            if user:
                return {
                    "user_id": user.user_id,
                    "name": user.name,
                    "preferences": user.preferences,
                    "travel_history": user.travel_history,
                    "interests": user.interests,
                    "budget_range": user.budget_range,
                    "languages": user.languages
                }
            return None
    
    def save_itinerary(self, itinerary_data: Dict[str, Any]) -> str:
        """Save trip itinerary"""
        with self.get_session() as session:
            itinerary = TripItinerary(**itinerary_data)
            session.add(itinerary)
            session.commit()
            return itinerary.itinerary_id
    
    def get_user_itineraries(self, user_id: str) -> List[Dict[str, Any]]:
        """Get user's saved itineraries"""
        with self.get_session() as session:
            itineraries = session.query(TripItinerary).filter(
                TripItinerary.user_id == user_id
            ).all()
            
            return [
                {
                    "itinerary_id": itin.itinerary_id,
                    "title": itin.title,
                    "destinations": itin.destinations,
                    "duration": itin.duration,
                    "estimated_cost": itin.estimated_cost,
                    "status": itin.status,
                    "created_at": itin.created_at.isoformat()
                }
                for itin in itineraries
            ]
    
    def cache_data(self, key: str, data: Any, category: str = "general", expires_hours: int = 24):
        """Cache data for offline use"""
        with self.get_session() as session:
            expires_at = datetime.utcnow().replace(hour=datetime.utcnow().hour + expires_hours)
            
            # Remove existing cache entry
            session.query(OfflineCache).filter(OfflineCache.cache_key == key).delete()
            
            # Add new cache entry
            cache_entry = OfflineCache(
                cache_key=key,
                data=data,
                category=category,
                expires_at=expires_at
            )
            session.add(cache_entry)
            session.commit()
    
    def get_cached_data(self, key: str) -> Optional[Any]:
        """Get cached data"""
        with self.get_session() as session:
            cache_entry = session.query(OfflineCache).filter(
                OfflineCache.cache_key == key,
                OfflineCache.expires_at > datetime.utcnow()
            ).first()
            
            return cache_entry.data if cache_entry else None
    
    def add_emergency_contacts(self, contacts_data: List[Dict[str, Any]]):
        """Add emergency contacts"""
        with self.get_session() as session:
            for contact_data in contacts_data:
                contact = EmergencyContact(**contact_data)
                session.add(contact)
            session.commit()
    
    def get_emergency_contacts(self, location: str) -> List[Dict[str, Any]]:
        """Get emergency contacts for location"""
        with self.get_session() as session:
            contacts = session.query(EmergencyContact).filter(
                EmergencyContact.location.ilike(f"%{location}%")
            ).all()
            
            return [
                {
                    "contact_type": contact.contact_type,
                    "name": contact.name,
                    "phone": contact.phone,
                    "address": contact.address,
                    "available_24x7": contact.available_24x7
                }
                for contact in contacts
            ]
    
    def cleanup_expired_cache(self):
        """Remove expired cache entries"""
        with self.get_session() as session:
            session.query(OfflineCache).filter(
                OfflineCache.expires_at < datetime.utcnow()
            ).delete()
            session.commit()
    
    def get_database_stats(self) -> Dict[str, Any]:
        """Get database statistics"""
        with self.get_session() as session:
            stats = {
                "destinations": session.query(Destination).count(),
                "cultural_info": session.query(CulturalInfo).count(),
                "food_cuisine": session.query(FoodCuisine).count(),
                "transportation": session.query(Transportation).count(),
                "accommodation": session.query(Accommodation).count(),
                "user_profiles": session.query(UserProfile).count(),
                "trip_itineraries": session.query(TripItinerary).count(),
                "cached_items": session.query(OfflineCache).count(),
                "emergency_contacts": session.query(EmergencyContact).count()
            }
            
            return stats
