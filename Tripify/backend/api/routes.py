"""
FastAPI Routes for Tripify-AI
Handles all API endpoints for the travel assistant
"""

from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import asyncio
from loguru import logger

from backend.trip_planner.planner import TravelPreferences, TripPlanner
from backend.ai_engine.inference_engine import AIInferenceEngine
from backend.rag_system.rag_engine import RAGEngine
from backend.voice_engine.voice_processor import VoiceProcessor

router = APIRouter()

# Pydantic models for request/response
class TravelQuery(BaseModel):
    query: str
    location: Optional[str] = "India"
    preferences: Optional[Dict[str, Any]] = {}

class TripPlanRequest(BaseModel):
    destination: str
    duration: int
    budget_range: str = "moderate"
    travel_style: str = "cultural"
    interests: List[str] = ["culture", "food"]
    group_size: int = 2
    start_location: str = "Delhi"

class VoiceCommand(BaseModel):
    command: str
    language: str = "en-IN"

class ChatMessage(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = {}

# Dependency to get app state
def get_ai_engine():
    from main import app
    return app.state.ai_engine

def get_rag_engine():
    from main import app
    return app.state.rag_engine

def get_trip_planner():
    from main import app
    return app.state.trip_planner

def get_voice_processor():
    from main import app
    return app.state.voice_processor

@router.post("/chat")
async def chat_with_ai(
    message: ChatMessage,
    ai_engine: AIInferenceEngine = Depends(get_ai_engine),
    rag_engine: RAGEngine = Depends(get_rag_engine)
):
    """Chat with AI assistant using RAG"""
    try:
        logger.info(f"💬 Chat request: {message.message}")
        
        # Generate response using RAG
        response = await rag_engine.generate_augmented_response(
            message.message,
            ai_engine,
            context_limit=3
        )
        
        return {
            "response": response["response"],
            "sources": response["sources"],
            "context_used": response["context_used"],
            "timestamp": response.get("timestamp")
        }
        
    except Exception as e:
        logger.error(f"Error in chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/plan-trip")
async def plan_trip(
    request: TripPlanRequest,
    trip_planner: TripPlanner = Depends(get_trip_planner),
    ai_engine: AIInferenceEngine = Depends(get_ai_engine),
    rag_engine: RAGEngine = Depends(get_rag_engine)
):
    """Create a personalized trip itinerary"""
    try:
        logger.info(f"🗺️ Trip planning request for {request.destination}")
        
        # Create travel preferences
        preferences = TravelPreferences(
            budget_range=request.budget_range,
            travel_style=request.travel_style,
            interests=request.interests,
            accommodation_type="moderate",
            group_size=request.group_size,
            duration=request.duration,
            mobility="moderate",
            dietary_restrictions=[],
            languages=["english", "hindi"]
        )
        
        # Generate itinerary
        itinerary = await trip_planner.create_personalized_itinerary(
            preferences,
            request.start_location,
            ai_engine,
            rag_engine
        )
        
        return {
            "itinerary_id": itinerary.id,
            "title": itinerary.title,
            "destinations": [dest.name for dest in itinerary.destinations],
            "total_duration": itinerary.total_duration,
            "estimated_cost": itinerary.estimated_cost,
            "daily_schedule": itinerary.daily_schedule,
            "transportation": itinerary.transportation,
            "accommodation": itinerary.accommodation,
            "cultural_notes": itinerary.cultural_notes,
            "emergency_contacts": itinerary.emergency_contacts
        }
        
    except Exception as e:
        logger.error(f"Error planning trip: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/voice-command")
async def process_voice_command(
    command: VoiceCommand,
    voice_processor: VoiceProcessor = Depends(get_voice_processor)
):
    """Process voice command"""
    try:
        logger.info(f"🎤 Voice command: {command.command}")
        
        # Set language
        voice_processor.set_language(command.language)
        
        # Parse command
        command_info = await voice_processor._parse_command(command.command)
        
        if command_info:
            # Execute command
            await voice_processor._execute_command(command_info)
            
            return {
                "understood": True,
                "command_type": command_info["type"],
                "intent": command_info["intent"],
                "extracted": command_info.get("extracted", []),
                "language": command_info["language"]
            }
        else:
            return {
                "understood": False,
                "message": "Command not recognized",
                "language": command.language
            }
            
    except Exception as e:
        logger.error(f"Error processing voice command: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/voice-upload")
async def upload_voice_file(
    file: UploadFile = File(...),
    voice_processor: VoiceProcessor = Depends(get_voice_processor)
):
    """Upload and process voice file"""
    try:
        # Save uploaded file temporarily
        import tempfile
        import os
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            # Process voice file
            command_info = await voice_processor.process_single_command(temp_file_path)
            
            if command_info:
                return {
                    "understood": True,
                    "command_type": command_info["type"],
                    "intent": command_info["intent"],
                    "extracted": command_info.get("extracted", []),
                    "language": command_info["language"]
                }
            else:
                return {
                    "understood": False,
                    "message": "Could not understand audio"
                }
        finally:
            # Clean up temp file
            os.unlink(temp_file_path)
            
    except Exception as e:
        logger.error(f"Error processing voice file: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/destinations")
async def get_destinations(
    state: Optional[str] = None,
    category: Optional[str] = None,
    rag_engine: RAGEngine = Depends(get_rag_engine)
):
    """Get available destinations"""
    try:
        query = "travel destinations in India"
        if state:
            query += f" in {state}"
        if category:
            query += f" {category}"
        
        destinations = await rag_engine.retrieve_relevant_context(
            query,
            collection_names=["destinations"],
            top_k=10
        )
        
        return {
            "destinations": destinations,
            "total": len(destinations)
        }
        
    except Exception as e:
        logger.error(f"Error getting destinations: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/cultural-info/{location}")
async def get_cultural_info(
    location: str,
    rag_engine: RAGEngine = Depends(get_rag_engine)
):
    """Get cultural information for a location"""
    try:
        cultural_info = await rag_engine.get_cultural_context(location)
        
        return {
            "location": location,
            "cultural_info": cultural_info,
            "total": len(cultural_info)
        }
        
    except Exception as e:
        logger.error(f"Error getting cultural info: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/search")
async def search_travel_info(
    query: TravelQuery,
    rag_engine: RAGEngine = Depends(get_rag_engine)
):
    """Search travel information"""
    try:
        results = await rag_engine.retrieve_relevant_context(
            query.query,
            top_k=5
        )
        
        return {
            "query": query.query,
            "results": results,
            "total": len(results)
        }
        
    except Exception as e:
        logger.error(f"Error searching: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/real-time-suggestions")
async def get_real_time_suggestions(
    location: str,
    budget: str = "moderate",
    interests: str = "culture,food",
    trip_planner: TripPlanner = Depends(get_trip_planner)
):
    """Get real-time travel suggestions"""
    try:
        from backend.trip_planner.planner import TravelPreferences
        
        preferences = TravelPreferences(
            budget_range=budget,
            travel_style="cultural",
            interests=interests.split(","),
            accommodation_type="moderate",
            group_size=2,
            duration=3,
            mobility="moderate",
            dietary_restrictions=[],
            languages=["english", "hindi"]
        )
        
        suggestions = await trip_planner.get_real_time_suggestions(
            location,
            preferences
        )
        
        return {
            "location": location,
            "suggestions": suggestions,
            "total": len(suggestions)
        }
        
    except Exception as e:
        logger.error(f"Error getting suggestions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/add-experience")
async def add_user_experience(
    experience: Dict[str, Any],
    rag_engine: RAGEngine = Depends(get_rag_engine)
):
    """Add user travel experience to knowledge base"""
    try:
        content = experience.get("content", "")
        metadata = experience.get("metadata", {})
        
        doc_id = await rag_engine.add_user_knowledge(
            content,
            metadata,
            "user_experiences"
        )
        
        return {
            "success": True,
            "document_id": doc_id,
            "message": "Experience added to knowledge base"
        }
        
    except Exception as e:
        logger.error(f"Error adding experience: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats")
async def get_system_stats(
    ai_engine: AIInferenceEngine = Depends(get_ai_engine),
    rag_engine: RAGEngine = Depends(get_rag_engine),
    trip_planner: TripPlanner = Depends(get_trip_planner),
    voice_processor: VoiceProcessor = Depends(get_voice_processor)
):
    """Get system statistics"""
    try:
        return {
            "ai_engine": ai_engine.get_model_info(),
            "rag_system": rag_engine.get_collection_stats(),
            "trip_planner": trip_planner.get_planner_stats(),
            "voice_processor": voice_processor.get_voice_stats(),
            "status": "operational"
        }
        
    except Exception as e:
        logger.error(f"Error getting stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/emergency")
async def get_emergency_info(location: str = "India"):
    """Get emergency contact information"""
    try:
        emergency_contacts = {
            "police": "100",
            "ambulance": "108",
            "fire": "101",
            "tourist_helpline": "1363",
            "women_helpline": "1091",
            "child_helpline": "1098",
            "disaster_management": "108",
            "location": location
        }
        
        return emergency_contacts
        
    except Exception as e:
        logger.error(f"Error getting emergency info: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/offline-sync")
async def sync_offline_data():
    """Sync data for offline use"""
    try:
        # This would handle syncing data when connectivity is available
        return {
            "success": True,
            "message": "Offline data synced successfully",
            "last_sync": "2024-01-15T10:30:00Z"
        }
        
    except Exception as e:
        logger.error(f"Error syncing offline data: {e}")
        raise HTTPException(status_code=500, detail=str(e))
