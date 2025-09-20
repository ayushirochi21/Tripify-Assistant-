"""
Offline Functionality Testing Script
Tests all offline capabilities of Tripify-AI
"""

import asyncio
import sys
from pathlib import Path
import json
import sqlite3
from loguru import logger
import requests
from unittest.mock import patch

# Add parent directory to path
sys.path.append(str(Path(__file__).parent.parent))

from backend.ai_engine.inference_engine import AIInferenceEngine
from backend.rag_system.rag_engine import RAGEngine
from backend.trip_planner.planner import TripPlanner, TravelPreferences
from backend.voice_engine.voice_processor import VoiceProcessor
from backend.database.models import DatabaseManager

class OfflineTester:
    """Test offline functionality"""
    
    def __init__(self):
        self.test_results = []
        
    async def run_all_tests(self):
        """Run comprehensive offline tests"""
        logger.info("🧪 Starting Offline Functionality Tests...")
        
        # Test database operations
        await self._test_database_offline()
        
        # Test AI inference offline
        await self._test_ai_inference_offline()
        
        # Test RAG system offline
        await self._test_rag_offline()
        
        # Test trip planning offline
        await self._test_trip_planning_offline()
        
        # Test voice processing offline
        await self._test_voice_processing_offline()
        
        # Test data caching
        await self._test_data_caching()
        
        # Generate test report
        self._generate_test_report()
        
        logger.info("✅ Offline testing completed!")
    
    async def _test_database_offline(self):
        """Test database operations without internet"""
        logger.info("🗄️ Testing database offline operations...")
        
        try:
            db_manager = DatabaseManager("data/test_tripify.db")
            db_manager.create_tables()
            
            # Test adding destination
            dest_data = {
                "name": "Test Destination",
                "state": "Test State",
                "latitude": 28.6139,
                "longitude": 77.2090,
                "category": "test",
                "description": "Test destination for offline testing",
                "best_season": ["january", "february"],
                "avg_cost_per_day": 2000,
                "duration_recommended": 2,
                "accessibility": "high",
                "cultural_significance": "Test significance",
                "activities": ["testing", "validation"]
            }
            
            dest_id = db_manager.add_destination(dest_data)
            
            # Test retrieving destinations
            destinations = db_manager.get_destinations()
            
            # Test caching
            db_manager.cache_data("test_key", {"test": "data"}, "test")
            cached_data = db_manager.get_cached_data("test_key")
            
            self.test_results.append({
                "test": "Database Offline",
                "status": "PASS",
                "details": f"Added destination ID: {dest_id}, Retrieved: {len(destinations)} destinations"
            })
            
        except Exception as e:
            self.test_results.append({
                "test": "Database Offline",
                "status": "FAIL",
                "details": str(e)
            })
    
    async def _test_ai_inference_offline(self):
        """Test AI inference without internet connection"""
        logger.info("🤖 Testing AI inference offline...")
        
        try:
            # Mock offline environment
            with patch('requests.get') as mock_get:
                mock_get.side_effect = requests.ConnectionError("No internet connection")
                
                ai_engine = AIInferenceEngine()
                
                # Test embeddings generation
                test_texts = ["Test travel query", "Another test query"]
                embeddings = await ai_engine.generate_embeddings(test_texts)
                
                # Test travel recommendation
                context = {
                    "location": "Delhi",
                    "budget": "moderate",
                    "interests": ["culture", "food"]
                }
                
                recommendation = await ai_engine.generate_travel_recommendation(
                    "Suggest places to visit in Delhi",
                    context
                )
                
                self.test_results.append({
                    "test": "AI Inference Offline",
                    "status": "PASS" if len(embeddings) > 0 and recommendation else "FAIL",
                    "details": f"Generated embeddings: {len(embeddings)}, Recommendation length: {len(recommendation)}"
                })
                
        except Exception as e:
            self.test_results.append({
                "test": "AI Inference Offline",
                "status": "FAIL",
                "details": str(e)
            })
    
    async def _test_rag_offline(self):
        """Test RAG system offline"""
        logger.info("📚 Testing RAG system offline...")
        
        try:
            rag_engine = RAGEngine()
            await rag_engine.initialize()
            
            # Test context retrieval
            context = await rag_engine.retrieve_relevant_context(
                "Tell me about Rajasthan culture",
                top_k=3
            )
            
            # Test location search
            location_info = await rag_engine.search_by_location("Jaipur")
            
            self.test_results.append({
                "test": "RAG System Offline",
                "status": "PASS" if len(context) > 0 else "FAIL",
                "details": f"Retrieved {len(context)} context items, {len(location_info)} location items"
            })
            
        except Exception as e:
            self.test_results.append({
                "test": "RAG System Offline",
                "status": "FAIL",
                "details": str(e)
            })
    
    async def _test_trip_planning_offline(self):
        """Test trip planning offline"""
        logger.info("🗺️ Testing trip planning offline...")
        
        try:
            trip_planner = TripPlanner()
            await trip_planner.initialize()
            
            # Create test preferences
            preferences = TravelPreferences(
                budget_range="moderate",
                travel_style="cultural",
                interests=["culture", "food"],
                accommodation_type="moderate",
                group_size=2,
                duration=3,
                mobility="moderate",
                dietary_restrictions=[],
                languages=["english", "hindi"]
            )
            
            # Test itinerary creation
            itinerary = await trip_planner.create_personalized_itinerary(
                preferences,
                "Delhi"
            )
            
            # Test real-time suggestions
            suggestions = await trip_planner.get_real_time_suggestions(
                "Mumbai",
                preferences
            )
            
            self.test_results.append({
                "test": "Trip Planning Offline",
                "status": "PASS" if itinerary and len(itinerary.destinations) > 0 else "FAIL",
                "details": f"Created itinerary with {len(itinerary.destinations)} destinations, {len(suggestions)} suggestions"
            })
            
        except Exception as e:
            self.test_results.append({
                "test": "Trip Planning Offline",
                "status": "FAIL",
                "details": str(e)
            })
    
    async def _test_voice_processing_offline(self):
        """Test voice processing offline"""
        logger.info("🎤 Testing voice processing offline...")
        
        try:
            voice_processor = VoiceProcessor()
            await voice_processor.initialize()
            
            # Test command parsing
            test_commands = [
                "Take me to Goa",
                "Plan a trip to Kerala",
                "Tell me about Delhi culture"
            ]
            
            parsed_commands = []
            for command in test_commands:
                parsed = await voice_processor._parse_command(command)
                if parsed:
                    parsed_commands.append(parsed)
            
            # Test language switching
            voice_processor.set_language("hi-IN")
            hindi_command = await voice_processor._parse_command("मुझे गोवा ले चलो")
            
            self.test_results.append({
                "test": "Voice Processing Offline",
                "status": "PASS" if len(parsed_commands) > 0 else "FAIL",
                "details": f"Parsed {len(parsed_commands)} commands, Hindi support: {hindi_command is not None}"
            })
            
        except Exception as e:
            self.test_results.append({
                "test": "Voice Processing Offline",
                "status": "FAIL",
                "details": str(e)
            })
    
    async def _test_data_caching(self):
        """Test data caching mechanisms"""
        logger.info("💾 Testing data caching...")
        
        try:
            # Test file-based caching
            cache_dir = Path("data/cache")
            cache_dir.mkdir(parents=True, exist_ok=True)
            
            # Test data serialization
            test_data = {
                "destinations": ["Delhi", "Mumbai", "Bangalore"],
                "preferences": {"budget": "moderate", "style": "cultural"},
                "timestamp": "2024-01-15T10:30:00Z"
            }
            
            cache_file = cache_dir / "test_cache.json"
            with open(cache_file, "w") as f:
                json.dump(test_data, f)
            
            # Test data retrieval
            with open(cache_file, "r") as f:
                cached_data = json.load(f)
            
            # Test database caching
            db_manager = DatabaseManager("data/test_cache.db")
            db_manager.create_tables()
            db_manager.cache_data("offline_test", test_data, "test")
            retrieved_data = db_manager.get_cached_data("offline_test")
            
            self.test_results.append({
                "test": "Data Caching",
                "status": "PASS" if cached_data and retrieved_data else "FAIL",
                "details": f"File cache: {len(cached_data)} items, DB cache: {retrieved_data is not None}"
            })
            
        except Exception as e:
            self.test_results.append({
                "test": "Data Caching",
                "status": "FAIL",
                "details": str(e)
            })
    
    def _generate_test_report(self):
        """Generate comprehensive test report"""
        logger.info("📊 Generating test report...")
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result["status"] == "PASS")
        failed_tests = total_tests - passed_tests
        
        report = {
            "test_summary": {
                "total_tests": total_tests,
                "passed": passed_tests,
                "failed": failed_tests,
                "success_rate": f"{(passed_tests/total_tests)*100:.1f}%"
            },
            "test_results": self.test_results,
            "recommendations": self._get_recommendations()
        }
        
        # Save report
        report_file = Path("data/offline_test_report.json")
        report_file.parent.mkdir(parents=True, exist_ok=True)
        
        with open(report_file, "w") as f:
            json.dump(report, f, indent=2)
        
        # Print summary
        logger.info(f"📈 Test Summary:")
        logger.info(f"  Total Tests: {total_tests}")
        logger.info(f"  Passed: {passed_tests}")
        logger.info(f"  Failed: {failed_tests}")
        logger.info(f"  Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        for result in self.test_results:
            status_emoji = "✅" if result["status"] == "PASS" else "❌"
            logger.info(f"  {status_emoji} {result['test']}: {result['details']}")
    
    def _get_recommendations(self):
        """Get recommendations based on test results"""
        recommendations = []
        
        failed_tests = [r for r in self.test_results if r["status"] == "FAIL"]
        
        if failed_tests:
            recommendations.append("Some offline functionality tests failed. Review the failed components.")
        
        if len([r for r in self.test_results if "AI Inference" in r["test"] and r["status"] == "PASS"]) > 0:
            recommendations.append("AI inference is working offline. Consider pre-loading more models.")
        
        if len([r for r in self.test_results if "Database" in r["test"] and r["status"] == "PASS"]) > 0:
            recommendations.append("Database operations are working offline. Consider adding more travel data.")
        
        recommendations.append("Test the application in airplane mode to ensure full offline functionality.")
        recommendations.append("Consider implementing progressive data sync when connectivity is restored.")
        
        return recommendations

async def main():
    """Main testing function"""
    tester = OfflineTester()
    await tester.run_all_tests()

if __name__ == "__main__":
    asyncio.run(main())
