"""
Voice Processing Engine for Multilingual Voice Navigation
Handles Hindi and English voice commands for hands-free operation
"""

import speech_recognition as sr
import pyttsx3
import asyncio
import threading
from typing import Dict, List, Any, Optional, Callable
from loguru import logger
import json
import re
from datetime import datetime


class VoiceProcessor:
    """Voice processing engine for multilingual voice navigation"""
    
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.microphone = None
        self.tts_engine = None
        self.is_listening = False
        self.voice_commands = {}
        self.supported_languages = ['en-IN', 'hi-IN']
        self.current_language = 'en-IN'
        self.command_callbacks = {}
        self.initialized = False
        
    async def initialize(self):
        """Initialize voice processing components"""
        try:
            logger.info("🎤 Initializing Voice Processor...")
            
            # Initialize microphone
            try:
                self.microphone = sr.Microphone()
                with self.microphone as source:
                    self.recognizer.adjust_for_ambient_noise(source, duration=1)
                logger.info("✅ Microphone initialized")
            except Exception as e:
                logger.warning(f"⚠️ Microphone initialization failed: {e}")
                self.microphone = None
            
            # Initialize text-to-speech
            try:
                self.tts_engine = pyttsx3.init()
                self._configure_tts()
                logger.info("✅ Text-to-speech initialized")
            except Exception as e:
                logger.warning(f"⚠️ TTS initialization failed: {e}")
                self.tts_engine = None
            
            # Load voice commands
            await self._load_voice_commands()
            
            self.initialized = True
            logger.info("🎉 Voice Processor initialized successfully!")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize voice processor: {e}")
            raise
    
    def _configure_tts(self):
        """Configure text-to-speech settings"""
        if self.tts_engine:
            # Set voice properties
            voices = self.tts_engine.getProperty('voices')
            
            # Try to find Indian English voice
            for voice in voices:
                if 'india' in voice.name.lower() or 'hindi' in voice.name.lower():
                    self.tts_engine.setProperty('voice', voice.id)
                    break
            
            # Set speech rate and volume
            self.tts_engine.setProperty('rate', 150)  # Slower for clarity
            self.tts_engine.setProperty('volume', 0.8)
    
    async def _load_voice_commands(self):
        """Load voice command patterns for Hindi and English"""
        self.voice_commands = {
            'en-IN': {
                'navigation': [
                    r'(?:take me to|go to|navigate to|direction to)\s+(.+)',
                    r'(?:how to reach|how to go to)\s+(.+)',
                    r'(?:find|search for|locate)\s+(.+)'
                ],
                'planning': [
                    r'(?:plan a trip to|create itinerary for|plan visit to)\s+(.+)',
                    r'(?:suggest places in|recommend places in|what to see in)\s+(.+)',
                    r'(?:book|find)\s+(?:hotel|accommodation|stay)\s+(?:in|at)\s+(.+)'
                ],
                'information': [
                    r'(?:tell me about|information about|what is)\s+(.+)',
                    r'(?:weather in|climate of)\s+(.+)',
                    r'(?:culture of|traditions of|festivals in)\s+(.+)'
                ],
                'assistance': [
                    r'(?:help|assist|support)',
                    r'(?:emergency|urgent|problem)',
                    r'(?:call|contact)\s+(?:police|ambulance|hospital)'
                ],
                'language': [
                    r'(?:switch to|change to|speak in)\s+(hindi|english)',
                    r'(?:translate|meaning of)\s+(.+)'
                ]
            },
            'hi-IN': {
                'navigation': [
                    r'(?:मुझे ले चलो|जाना है|रास्ता बताओ)\s+(.+)',
                    r'(?:कैसे जाऊं|कैसे पहुंचूं)\s+(.+)',
                    r'(?:खोजो|ढूंढो)\s+(.+)'
                ],
                'planning': [
                    r'(?:यात्रा की योजना|ट्रिप प्लान करो)\s+(.+)',
                    r'(?:सुझाव दो|बताओ क्या देखें)\s+(.+)',
                    r'(?:होटल|ठहरने की जगह)\s+(?:में|पर)\s+(.+)'
                ],
                'information': [
                    r'(?:बताओ|जानकारी दो)\s+(.+)',
                    r'(?:मौसम|जलवायु)\s+(.+)',
                    r'(?:संस्कृति|परंपरा|त्योहार)\s+(.+)'
                ],
                'assistance': [
                    r'(?:मदद|सहायता)',
                    r'(?:आपातकाल|समस्या|परेशानी)',
                    r'(?:फोन करो|संपर्क करो)\s+(?:पुलिस|एम्बुलेंस|अस्पताल)'
                ],
                'language': [
                    r'(?:बदलो|अंग्रेजी में बोलो|हिंदी में बोलो)',
                    r'(?:अनुवाद|मतलब)\s+(.+)'
                ]
            }
        }
        
        logger.info("📝 Voice commands loaded for Hindi and English")
    
    async def start_listening(self, callback: Optional[Callable] = None):
        """Start continuous voice listening"""
        if not self.microphone:
            logger.warning("⚠️ No microphone available for voice input")
            return
        
        self.is_listening = True
        logger.info("👂 Started voice listening...")
        
        def listen_continuously():
            while self.is_listening:
                try:
                    with self.microphone as source:
                        # Listen for audio with timeout
                        audio = self.recognizer.listen(source, timeout=1, phrase_time_limit=5)
                    
                    # Process audio in background
                    threading.Thread(
                        target=self._process_audio,
                        args=(audio, callback),
                        daemon=True
                    ).start()
                    
                except sr.WaitTimeoutError:
                    pass  # Normal timeout, continue listening
                except Exception as e:
                    logger.error(f"Error in continuous listening: {e}")
                    break
        
        # Start listening in background thread
        threading.Thread(target=listen_continuously, daemon=True).start()
    
    def _process_audio(self, audio, callback: Optional[Callable] = None):
        """Process captured audio"""
        try:
            # Try to recognize speech
            text = self.recognizer.recognize_google(
                audio, 
                language=self.current_language
            )
            
            logger.info(f"🎯 Recognized: {text}")
            
            # Process the command
            asyncio.create_task(self._process_voice_command(text, callback))
            
        except sr.UnknownValueError:
            logger.debug("Could not understand audio")
        except sr.RequestError as e:
            logger.error(f"Speech recognition error: {e}")
    
    async def _process_voice_command(self, text: str, callback: Optional[Callable] = None):
        """Process recognized voice command"""
        try:
            command_info = await self._parse_command(text)
            
            if command_info:
                logger.info(f"🎯 Command: {command_info['type']} - {command_info['intent']}")
                
                # Execute callback if provided
                if callback:
                    await callback(command_info)
                
                # Execute built-in command handlers
                await self._execute_command(command_info)
            else:
                await self.speak("मुझे समझ नहीं आया। कृपया दोबारा कहें।" if self.current_language == 'hi-IN' 
                                else "I didn't understand. Please try again.")
                
        except Exception as e:
            logger.error(f"Error processing voice command: {e}")
    
    async def _parse_command(self, text: str) -> Optional[Dict[str, Any]]:
        """Parse voice command and extract intent"""
        text = text.lower().strip()
        
        # Get commands for current language
        commands = self.voice_commands.get(self.current_language, {})
        
        for command_type, patterns in commands.items():
            for pattern in patterns:
                match = re.search(pattern, text)
                if match:
                    return {
                        'type': command_type,
                        'intent': text,
                        'extracted': match.groups() if match.groups() else [],
                        'language': self.current_language,
                        'timestamp': datetime.now().isoformat()
                    }
        
        return None
    
    async def _execute_command(self, command_info: Dict[str, Any]):
        """Execute parsed voice command"""
        command_type = command_info['type']
        extracted = command_info.get('extracted', [])
        
        try:
            if command_type == 'navigation':
                if extracted:
                    destination = extracted[0]
                    await self._handle_navigation_command(destination)
                else:
                    await self.speak("कहां जाना है?" if self.current_language == 'hi-IN' 
                                    else "Where would you like to go?")
            
            elif command_type == 'planning':
                if extracted:
                    location = extracted[0]
                    await self._handle_planning_command(location)
                else:
                    await self.speak("किस जगह के लिए प्लान करना है?" if self.current_language == 'hi-IN' 
                                    else "Which place would you like to plan for?")
            
            elif command_type == 'information':
                if extracted:
                    topic = extracted[0]
                    await self._handle_information_command(topic)
                else:
                    await self.speak("किस बारे में जानना है?" if self.current_language == 'hi-IN' 
                                    else "What would you like to know about?")
            
            elif command_type == 'assistance':
                await self._handle_assistance_command(command_info['intent'])
            
            elif command_type == 'language':
                await self._handle_language_command(command_info['intent'])
                
        except Exception as e:
            logger.error(f"Error executing command: {e}")
            await self.speak("कुछ गलती हुई है।" if self.current_language == 'hi-IN' 
                            else "Something went wrong.")
    
    async def _handle_navigation_command(self, destination: str):
        """Handle navigation-related commands"""
        response = f"नेवीगेशन शुरू कर रहा हूं {destination} के लिए" if self.current_language == 'hi-IN' \
                  else f"Starting navigation to {destination}"
        await self.speak(response)
        
        # Here you would integrate with actual navigation logic
        logger.info(f"🗺️ Navigation requested to: {destination}")
    
    async def _handle_planning_command(self, location: str):
        """Handle trip planning commands"""
        response = f"{location} के लिए यात्रा योजना बना रहा हूं" if self.current_language == 'hi-IN' \
                  else f"Creating travel plan for {location}"
        await self.speak(response)
        
        logger.info(f"📋 Trip planning requested for: {location}")
    
    async def _handle_information_command(self, topic: str):
        """Handle information requests"""
        response = f"{topic} के बारे में जानकारी खोज रहा हूं" if self.current_language == 'hi-IN' \
                  else f"Searching for information about {topic}"
        await self.speak(response)
        
        logger.info(f"ℹ️ Information requested about: {topic}")
    
    async def _handle_assistance_command(self, intent: str):
        """Handle assistance and emergency commands"""
        if any(word in intent for word in ['emergency', 'urgent', 'आपातकाल', 'समस्या']):
            response = "आपातकालीन सेवाओं से संपर्क कर रहा हूं" if self.current_language == 'hi-IN' \
                      else "Contacting emergency services"
            await self.speak(response)
            
            # Emergency contacts
            emergency_info = {
                'police': '100',
                'ambulance': '108',
                'fire': '101',
                'tourist_helpline': '1363'
            }
            
            logger.info("🚨 Emergency assistance requested")
            logger.info(f"Emergency contacts: {emergency_info}")
        else:
            response = "मैं आपकी मदद के लिए यहां हूं। क्या चाहिए?" if self.current_language == 'hi-IN' \
                      else "I'm here to help. What do you need?"
            await self.speak(response)
    
    async def _handle_language_command(self, intent: str):
        """Handle language switching commands"""
        if 'hindi' in intent or 'हिंदी' in intent:
            self.current_language = 'hi-IN'
            await self.speak("अब मैं हिंदी में बात करूंगा")
        elif 'english' in intent or 'अंग्रेजी' in intent:
            self.current_language = 'en-IN'
            await self.speak("Now I will speak in English")
        
        logger.info(f"🌐 Language switched to: {self.current_language}")
    
    async def speak(self, text: str, language: Optional[str] = None):
        """Convert text to speech"""
        if not self.tts_engine:
            logger.warning("⚠️ TTS engine not available")
            return
        
        try:
            # Use specified language or current language
            lang = language or self.current_language
            
            # Log what we're saying
            logger.info(f"🗣️ Speaking ({lang}): {text}")
            
            # Speak the text
            def speak_text():
                self.tts_engine.say(text)
                self.tts_engine.runAndWait()
            
            # Run TTS in background thread to avoid blocking
            threading.Thread(target=speak_text, daemon=True).start()
            
        except Exception as e:
            logger.error(f"Error in text-to-speech: {e}")
    
    async def process_single_command(self, audio_file: str = None) -> Optional[Dict[str, Any]]:
        """Process a single voice command from file or microphone"""
        if not self.microphone and not audio_file:
            logger.warning("⚠️ No audio input available")
            return None
        
        try:
            if audio_file:
                # Process from file
                with sr.AudioFile(audio_file) as source:
                    audio = self.recognizer.record(source)
            else:
                # Process from microphone
                with self.microphone as source:
                    logger.info("🎤 Listening for command...")
                    audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=10)
            
            # Recognize speech
            text = self.recognizer.recognize_google(audio, language=self.current_language)
            logger.info(f"🎯 Recognized: {text}")
            
            # Parse and return command info
            return await self._parse_command(text)
            
        except sr.WaitTimeoutError:
            logger.info("⏰ Listening timeout")
            return None
        except sr.UnknownValueError:
            logger.info("❓ Could not understand audio")
            return None
        except Exception as e:
            logger.error(f"Error processing single command: {e}")
            return None
    
    def stop_listening(self):
        """Stop continuous voice listening"""
        self.is_listening = False
        logger.info("🔇 Stopped voice listening")
    
    def set_language(self, language: str):
        """Set the current language"""
        if language in self.supported_languages:
            self.current_language = language
            logger.info(f"🌐 Language set to: {language}")
        else:
            logger.warning(f"⚠️ Unsupported language: {language}")
    
    def register_command_callback(self, command_type: str, callback: Callable):
        """Register callback for specific command types"""
        self.command_callbacks[command_type] = callback
        logger.info(f"📞 Registered callback for: {command_type}")
    
    def get_voice_stats(self) -> Dict[str, Any]:
        """Get voice processor statistics"""
        return {
            'initialized': self.initialized,
            'microphone_available': self.microphone is not None,
            'tts_available': self.tts_engine is not None,
            'current_language': self.current_language,
            'supported_languages': self.supported_languages,
            'is_listening': self.is_listening,
            'command_types': list(self.voice_commands.get(self.current_language, {}).keys())
        }
