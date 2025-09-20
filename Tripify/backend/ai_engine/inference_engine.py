"""
AI Inference Engine for Offline Processing
Handles on-device AI model inference for travel recommendations
"""

import torch
from transformers import AutoTokenizer, AutoModel, pipeline
from sentence_transformers import SentenceTransformer
import numpy as np
from typing import List, Dict, Any, Optional
from loguru import logger
import asyncio
import os


class AIInferenceEngine:
    """Offline AI inference engine for travel recommendations"""
    
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.models = {}
        self.tokenizers = {}
        self.embeddings_model = None
        self.text_generator = None
        self.initialized = False
        
    async def initialize(self):
        """Initialize AI models for offline inference"""
        try:
            logger.info("🤖 Initializing AI Inference Engine...")
            
            # Load sentence transformer for embeddings
            self.embeddings_model = SentenceTransformer(
                'sentence-transformers/all-MiniLM-L6-v2'
            )
            logger.info("✅ Embeddings model loaded")
            
            # Load text generation model (lightweight for offline use)
            self.text_generator = pipeline(
                "text-generation",
                model="microsoft/DialoGPT-small",
                device=0 if self.device == "cuda" else -1,
                max_length=512
            )
            logger.info("✅ Text generation model loaded")
            
            self.initialized = True
            logger.info("🎉 AI Inference Engine initialized successfully!")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize AI engine: {e}")
            raise
    
    async def generate_embeddings(self, texts: List[str]) -> np.ndarray:
        """Generate embeddings for text data"""
        if not self.initialized:
            await self.initialize()
            
        try:
            embeddings = self.embeddings_model.encode(texts)
            return embeddings
        except Exception as e:
            logger.error(f"Error generating embeddings: {e}")
            return np.array([])
    
    async def generate_travel_recommendation(
        self, 
        user_query: str, 
        context: Dict[str, Any]
    ) -> str:
        """Generate personalized travel recommendations"""
        if not self.initialized:
            await self.initialize()
            
        try:
            # Create prompt with Indian travel context
            prompt = self._create_travel_prompt(user_query, context)
            
            # Generate response
            response = self.text_generator(
                prompt,
                max_length=200,
                num_return_sequences=1,
                temperature=0.7,
                do_sample=True,
                pad_token_id=50256
            )
            
            generated_text = response[0]['generated_text']
            # Extract only the new generated part
            recommendation = generated_text[len(prompt):].strip()
            
            return self._post_process_recommendation(recommendation)
            
        except Exception as e:
            logger.error(f"Error generating recommendation: {e}")
            return "I apologize, but I'm having trouble generating recommendations right now. Please try again."
    
    def _create_travel_prompt(self, query: str, context: Dict[str, Any]) -> str:
        """Create contextual prompt for travel recommendations"""
        location = context.get('location', 'India')
        budget = context.get('budget', 'moderate')
        interests = context.get('interests', ['culture', 'food'])
        
        prompt = f"""Travel Assistant for India:
User Query: {query}
Location: {location}
Budget: {budget}
Interests: {', '.join(interests)}

Recommendation: """
        
        return prompt
    
    def _post_process_recommendation(self, text: str) -> str:
        """Post-process generated recommendations"""
        # Clean up the generated text
        text = text.strip()
        
        # Add India-specific context if missing
        if not any(word in text.lower() for word in ['india', 'indian', 'bharat']):
            text = f"For your trip in India: {text}"
        
        # Ensure it ends properly
        if not text.endswith('.'):
            text += '.'
            
        return text
    
    async def analyze_user_preferences(
        self, 
        user_history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Analyze user travel preferences from history"""
        try:
            preferences = {
                'preferred_destinations': [],
                'budget_range': 'moderate',
                'travel_style': 'cultural',
                'interests': [],
                'seasonal_preferences': []
            }
            
            if not user_history:
                return preferences
            
            # Extract patterns from user history
            destinations = [trip.get('destination', '') for trip in user_history]
            budgets = [trip.get('budget', 0) for trip in user_history if trip.get('budget')]
            
            # Analyze destination preferences
            if destinations:
                preferences['preferred_destinations'] = list(set(destinations))
            
            # Analyze budget patterns
            if budgets:
                avg_budget = sum(budgets) / len(budgets)
                if avg_budget < 5000:
                    preferences['budget_range'] = 'budget'
                elif avg_budget > 20000:
                    preferences['budget_range'] = 'luxury'
                else:
                    preferences['budget_range'] = 'moderate'
            
            return preferences
            
        except Exception as e:
            logger.error(f"Error analyzing preferences: {e}")
            return {}
    
    async def semantic_search(
        self, 
        query: str, 
        documents: List[str], 
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        """Perform semantic search on documents"""
        try:
            # Generate query embedding
            query_embedding = await self.generate_embeddings([query])
            
            # Generate document embeddings
            doc_embeddings = await self.generate_embeddings(documents)
            
            # Calculate similarities
            similarities = np.dot(query_embedding, doc_embeddings.T).flatten()
            
            # Get top-k results
            top_indices = np.argsort(similarities)[::-1][:top_k]
            
            results = []
            for idx in top_indices:
                results.append({
                    'document': documents[idx],
                    'similarity': float(similarities[idx]),
                    'index': int(idx)
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Error in semantic search: {e}")
            return []
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about loaded models"""
        return {
            'device': self.device,
            'initialized': self.initialized,
            'embeddings_model': 'all-MiniLM-L6-v2',
            'text_generator': 'DialoGPT-small',
            'cuda_available': torch.cuda.is_available()
        }
