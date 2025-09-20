"""
Retrieval-Augmented Generation (RAG) Engine
Handles offline knowledge retrieval and augmented generation for travel queries
"""

import chromadb
from chromadb.config import Settings
import numpy as np
from typing import List, Dict, Any, Optional
from loguru import logger
import json
import os
from pathlib import Path
import asyncio


class RAGEngine:
    """RAG system for offline travel knowledge retrieval"""
    
    def __init__(self):
        self.client = None
        self.collections = {}
        self.initialized = False
        self.data_path = Path("data/travel_knowledge")
        
    async def initialize(self):
        """Initialize ChromaDB and load travel knowledge base"""
        try:
            logger.info("📚 Initializing RAG Engine...")
            
            # Initialize ChromaDB client for offline use
            self.client = chromadb.PersistentClient(
                path="./data/chromadb",
                settings=Settings(
                    anonymized_telemetry=False,
                    allow_reset=True
                )
            )
            
            # Create or get collections
            await self._setup_collections()
            
            # Load India travel knowledge base
            await self._load_travel_knowledge()
            
            self.initialized = True
            logger.info("✅ RAG Engine initialized successfully!")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize RAG engine: {e}")
            raise
    
    async def _setup_collections(self):
        """Setup ChromaDB collections for different types of travel data"""
        collections_config = {
            "destinations": "Indian destinations, attractions, and places to visit",
            "cultural_info": "Cultural practices, festivals, and traditions",
            "food_cuisine": "Regional cuisines, restaurants, and food recommendations",
            "transportation": "Travel modes, routes, and transportation options",
            "accommodation": "Hotels, homestays, and lodging options",
            "activities": "Things to do, experiences, and activities",
            "practical_info": "Visa, currency, safety, and practical travel information"
        }
        
        for name, description in collections_config.items():
            try:
                collection = self.client.get_or_create_collection(
                    name=name,
                    metadata={"description": description}
                )
                self.collections[name] = collection
                logger.info(f"📁 Collection '{name}' ready")
            except Exception as e:
                logger.error(f"Error creating collection {name}: {e}")
    
    async def _load_travel_knowledge(self):
        """Load pre-compiled India travel knowledge into vector database"""
        # Sample India travel knowledge base
        travel_data = {
            "destinations": [
                {
                    "id": "rajasthan_jaipur",
                    "content": "Jaipur, the Pink City of Rajasthan, is famous for its magnificent palaces, forts, and vibrant culture. Key attractions include Amber Fort, City Palace, Hawa Mahal, and Jantar Mantar. Best visited during October to March. Known for traditional Rajasthani cuisine, handicrafts, and colorful bazaars.",
                    "metadata": {"state": "Rajasthan", "type": "city", "category": "heritage"}
                },
                {
                    "id": "kerala_backwaters",
                    "content": "Kerala backwaters offer a unique experience of cruising through interconnected canals, rivers, and lakes. Alleppey and Kumarakom are popular starting points. Best experienced on traditional houseboats. Ideal time is October to February. Famous for coconut groves, paddy fields, and Ayurvedic treatments.",
                    "metadata": {"state": "Kerala", "type": "nature", "category": "backwaters"}
                },
                {
                    "id": "goa_beaches",
                    "content": "Goa offers pristine beaches, Portuguese colonial architecture, and vibrant nightlife. North Goa has popular beaches like Baga and Calangute, while South Goa offers quieter beaches like Palolem. Best visited from November to February. Famous for seafood, feni, and beach shacks.",
                    "metadata": {"state": "Goa", "type": "beach", "category": "leisure"}
                }
            ],
            "cultural_info": [
                {
                    "id": "diwali_festival",
                    "content": "Diwali, the Festival of Lights, is celebrated across India in October/November. Houses are decorated with diyas and rangoli. People exchange sweets and gifts. Major celebrations in Delhi, Mumbai, and Varanasi. Fireworks and special prayers mark the occasion.",
                    "metadata": {"type": "festival", "season": "autumn", "religion": "hindu"}
                },
                {
                    "id": "namaste_greeting",
                    "content": "Namaste is the traditional Indian greeting, performed by joining palms together and bowing slightly. It means 'I bow to you' and shows respect. Used throughout India regardless of religion. Appropriate in both formal and informal settings.",
                    "metadata": {"type": "etiquette", "category": "greeting", "universal": True}
                }
            ],
            "food_cuisine": [
                {
                    "id": "north_indian_cuisine",
                    "content": "North Indian cuisine features wheat-based breads like roti and naan, rich gravies, and dairy products. Popular dishes include butter chicken, dal makhani, and biryani. Heavy use of ghee, cream, and spices like garam masala. Vegetarian options are abundant.",
                    "metadata": {"region": "north", "type": "cuisine", "staple": "wheat"}
                },
                {
                    "id": "south_indian_cuisine",
                    "content": "South Indian cuisine is rice-based with coconut, curry leaves, and tamarind as key ingredients. Famous for dosa, idli, sambar, and rasam. Generally spicier than North Indian food. Predominantly vegetarian with excellent seafood in coastal areas.",
                    "metadata": {"region": "south", "type": "cuisine", "staple": "rice"}
                }
            ]
        }
        
        # Add data to collections
        for collection_name, items in travel_data.items():
            if collection_name in self.collections:
                collection = self.collections[collection_name]
                
                # Prepare data for ChromaDB
                documents = [item["content"] for item in items]
                metadatas = [item["metadata"] for item in items]
                ids = [item["id"] for item in items]
                
                # Add to collection
                collection.add(
                    documents=documents,
                    metadatas=metadatas,
                    ids=ids
                )
                
                logger.info(f"📊 Loaded {len(items)} items into {collection_name}")
    
    async def retrieve_relevant_context(
        self, 
        query: str, 
        collection_names: Optional[List[str]] = None,
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        """Retrieve relevant context for a given query"""
        if not self.initialized:
            await self.initialize()
        
        try:
            results = []
            collections_to_search = collection_names or list(self.collections.keys())
            
            for collection_name in collections_to_search:
                if collection_name in self.collections:
                    collection = self.collections[collection_name]
                    
                    # Query the collection
                    query_results = collection.query(
                        query_texts=[query],
                        n_results=min(top_k, 10)
                    )
                    
                    # Process results
                    if query_results['documents'] and query_results['documents'][0]:
                        for i, doc in enumerate(query_results['documents'][0]):
                            results.append({
                                'content': doc,
                                'metadata': query_results['metadatas'][0][i] if query_results['metadatas'][0] else {},
                                'collection': collection_name,
                                'distance': query_results['distances'][0][i] if query_results['distances'][0] else 0,
                                'id': query_results['ids'][0][i] if query_results['ids'][0] else f"{collection_name}_{i}"
                            })
            
            # Sort by relevance (lower distance = more relevant)
            results.sort(key=lambda x: x['distance'])
            
            return results[:top_k]
            
        except Exception as e:
            logger.error(f"Error retrieving context: {e}")
            return []
    
    async def generate_augmented_response(
        self, 
        query: str, 
        ai_engine,
        context_limit: int = 3
    ) -> Dict[str, Any]:
        """Generate response using retrieved context and AI inference"""
        try:
            # Retrieve relevant context
            context_docs = await self.retrieve_relevant_context(
                query, 
                top_k=context_limit
            )
            
            # Prepare context for AI generation
            context_text = "\n\n".join([
                f"Context {i+1}: {doc['content']}" 
                for i, doc in enumerate(context_docs)
            ])
            
            # Create enhanced context for AI
            enhanced_context = {
                'retrieved_context': context_text,
                'location': 'India',
                'cultural_context': True,
                'offline_mode': True
            }
            
            # Generate response using AI engine
            response = await ai_engine.generate_travel_recommendation(
                query, 
                enhanced_context
            )
            
            return {
                'response': response,
                'sources': context_docs,
                'query': query,
                'context_used': len(context_docs)
            }
            
        except Exception as e:
            logger.error(f"Error generating augmented response: {e}")
            return {
                'response': "I apologize, but I'm having trouble accessing my knowledge base right now.",
                'sources': [],
                'query': query,
                'context_used': 0
            }
    
    async def add_user_knowledge(
        self, 
        content: str, 
        metadata: Dict[str, Any], 
        collection_name: str = "user_experiences"
    ):
        """Add user-generated content to knowledge base"""
        try:
            # Create user experiences collection if it doesn't exist
            if collection_name not in self.collections:
                collection = self.client.get_or_create_collection(
                    name=collection_name,
                    metadata={"description": "User-generated travel experiences and reviews"}
                )
                self.collections[collection_name] = collection
            
            collection = self.collections[collection_name]
            
            # Generate unique ID
            import time
            doc_id = f"user_{int(time.time())}_{hash(content) % 10000}"
            
            # Add to collection
            collection.add(
                documents=[content],
                metadatas=[metadata],
                ids=[doc_id]
            )
            
            logger.info(f"📝 Added user knowledge to {collection_name}")
            return doc_id
            
        except Exception as e:
            logger.error(f"Error adding user knowledge: {e}")
            return None
    
    async def search_by_location(
        self, 
        location: str, 
        category: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Search for information specific to a location"""
        query = f"travel information about {location}"
        if category:
            query += f" {category}"
        
        return await self.retrieve_relevant_context(query, top_k=10)
    
    async def get_cultural_context(self, location: str) -> List[Dict[str, Any]]:
        """Get cultural information for a specific location"""
        return await self.retrieve_relevant_context(
            f"cultural practices traditions festivals in {location}",
            collection_names=["cultural_info"],
            top_k=5
        )
    
    def get_collection_stats(self) -> Dict[str, Any]:
        """Get statistics about the knowledge base"""
        stats = {}
        for name, collection in self.collections.items():
            try:
                count = collection.count()
                stats[name] = count
            except:
                stats[name] = 0
        
        return {
            'collections': stats,
            'total_documents': sum(stats.values()),
            'initialized': self.initialized
        }
