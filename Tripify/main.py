"""
Tripify-AI: Intelligent Offline Travel Assistant for Bharat
Main application entry point
"""

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import asyncio
from loguru import logger

from backend.ai_engine.inference_engine import AIInferenceEngine
from backend.rag_system.rag_engine import RAGEngine
from backend.trip_planner.planner import TripPlanner
from backend.voice_engine.voice_processor import VoiceProcessor
from backend.api import routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize and cleanup application resources"""
    logger.info("🚀 Starting Tripify-AI...")
    
    # Initialize AI components
    app.state.ai_engine = AIInferenceEngine()
    app.state.rag_engine = RAGEngine()
    app.state.trip_planner = TripPlanner()
    app.state.voice_processor = VoiceProcessor()
    
    # Load models and data
    await app.state.ai_engine.initialize()
    await app.state.rag_engine.initialize()
    
    logger.info("✅ Tripify-AI initialized successfully!")
    
    yield
    
    # Cleanup
    logger.info("🔄 Shutting down Tripify-AI...")


# Create FastAPI application
app = FastAPI(
    title="Tripify-AI",
    description="Intelligent Offline Travel Assistant for Bharat",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(routes.router, prefix="/api/v1")

# Serve static files
app.mount("/static", StaticFiles(directory="frontend/build"), name="static")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to Tripify-AI 🇮🇳",
        "description": "Intelligent Offline Travel Assistant for Bharat",
        "version": "1.0.0",
        "status": "online"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "ai_engine": "ready",
        "rag_system": "ready",
        "voice_engine": "ready"
    }


if __name__ == "__main__":
    logger.info("🇮🇳 Starting Tripify-AI Server...")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
