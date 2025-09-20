// Tripify-AI Website JavaScript
class TripifyApp {
    constructor() {
        this.isListening = false;
        this.recognition = null;
        this.currentPage = this.getCurrentPage();
        this.currentLanguage = this.getStoredLanguage() || 'en-IN';
        this.manualLanguage = false; // if user explicitly picked a language
        this.isOffline = !navigator.onLine;
        this.supportedLanguages = [
            { code: 'en-IN', label: 'English (India)' },
            { code: 'hi-IN', label: 'हिन्दी' },
            { code: 'bn-IN', label: 'বাংলা' },
            { code: 'as-IN', label: 'অসমীয়া' },
            { code: 'ta-IN', label: 'தமிழ்' },
            { code: 'te-IN', label: 'తెలుగు' },
            { code: 'mr-IN', label: 'मराठी' },
            { code: 'gu-IN', label: 'ગુજરાતી' },
            { code: 'kn-IN', label: 'ಕನ್ನಡ' },
            { code: 'ml-IN', label: 'മലയാളം' },
            { code: 'pa-IN', label: 'ਪੰਜਾਬੀ' },
            { code: 'or-IN', label: 'ଓଡ଼ିଆ' },
            { code: 'ur-IN', label: 'اردو' },
            { code: 'ne-NP', label: 'नेपाली' },
            { code: 'si-LK', label: 'සිංහල' },
            { code: 'bo-CN', label: 'བོད་ཡིག (Tibetan)' },
            { code: 'ks-IN', label: 'كٲشُر / कश्मीरी' },
            { code: 'sd-IN', label: 'سنڌي / सिन्धी' },
            { code: 'sa-IN', label: 'संस्कृतम्' },
            { code: 'mai-IN', label: 'मैथिली' },
            { code: 'bho-IN', label: 'भोजपुरी' },
            { code: 'kok-IN', label: 'कोंकणी' },
            { code: 'doi-IN', label: 'डोगरी' },
            { code: 'en-GB', label: 'English (UK)' },
            { code: 'en-US', label: 'English (US)' }
        ];
        this.init();
    }

    init() {
        this.initNavigation();
        this.initVoiceRecognition();
        this.initLanguageControls();
        this.initChat();
        this.initAnimations();
        this.initServiceWorker();
        this.bindEvents();
        // Apply i18n on load if available
        try { if (window.TripifyI18n) window.TripifyI18n.apply(this.currentLanguage); } catch(_) {}
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('trip-planner')) return 'trip-planner';
        if (path.includes('voice-assistant')) return 'voice-assistant';
        if (path.includes('cultural-guide')) return 'cultural-guide';
        if (path.includes('map')) return 'map';
        if (path.includes('about')) return 'about';
        return 'home';
    }

    initNavigation() {
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                navMenu.classList.toggle('active');
                
                // Update hamburger icon
                const icon = navToggle.querySelector('.material-icons');
                if (icon) {
                    icon.textContent = navMenu.classList.contains('active') ? 'close' : 'menu';
                }
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                    navMenu.classList.remove('active');
                    const icon = navToggle.querySelector('.material-icons');
                    if (icon) {
                        icon.textContent = 'menu';
                    }
                }
            });
            
            // Close menu when clicking on nav links
            const navLinks = navMenu.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                    const icon = navToggle.querySelector('.material-icons');
                    if (icon) {
                        icon.textContent = 'menu';
                    }
                });
            });
            
            // Handle window resize
            window.addEventListener('resize', () => {
                if (window.innerWidth > 768) {
                    navMenu.classList.remove('active');
                    const icon = navToggle.querySelector('.material-icons');
                    if (icon) {
                        icon.textContent = 'menu';
                    }
                }
            });
        }

        // Set active nav link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.includes(this.currentPage)) {
                link.classList.add('active');
            }
        });
    }

    initServiceWorker() {
        if ('serviceWorker' in navigator) {
            // Register service worker for offline support and tile caching
            navigator.serviceWorker.register('sw.js')
                .then(reg => {
                    console.log('Service Worker registered', reg.scope);
                })
                .catch(err => {
                    console.warn('Service Worker registration failed:', err);
                });
        }
    }

    initVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = this.currentLanguage;

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                // Detect language from transcript and adapt unless user forced selection
                let langForTurn = this.currentLanguage;
                if (!this.manualLanguage) {
                    const detected = this.detectLanguageFromText(transcript) || this.currentLanguage;
                    if (detected !== this.currentLanguage) {
                        this.setLanguage(detected);
                    }
                    langForTurn = detected;
                }
                this.handleVoiceCommand(transcript, langForTurn);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.stopListening();
            };

            this.recognition.onend = () => {
                this.stopListening();
            };
        }
    }

    initChat() {
        const chatInput = document.getElementById('chatInput');
        const sendButton = document.getElementById('sendButton');
        const keyBtn = document.getElementById('chatKeyBtn');

        // initialize in-memory chat history
        this.chatHistory = this.chatHistory || [];
        if (this.chatHistory.length === 0) {
            this.chatHistory.push({ role: 'system', content: 'You are Tripify-AI, a friendly Indian travel assistant. Answer concisely with practical tips for India travel. Keep responses safe and helpful. Use Hindi or English matching user language when possible.' });
        }

        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });

            // Auto-resize textarea
            chatInput.addEventListener('input', function() {
                this.style.height = 'auto';
                this.style.height = Math.min(this.scrollHeight, 120) + 'px';
            });
        }

        if (sendButton) {
            sendButton.addEventListener('click', () => this.sendMessage());
        }

        if (keyBtn) {
            keyBtn.addEventListener('click', () => {
                const existing = this.getGeminiKey() || '';
                const k = prompt('Enter Gemini API Key (kept in this browser only):', existing);
                if (k !== null) {
                    try { localStorage.setItem('gemini_api_key', k.trim()); } catch(_) {}
                    this.showNotification(k ? 'Gemini key saved locally' : 'Gemini key cleared', 'info');
                }
            });
        }
    }

    initAnimations() {
        // Intersection Observer for animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
                }
            });
        }, observerOptions);

        // Observe elements with animation class
        document.querySelectorAll('.card, .feature-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            observer.observe(el);
        });
    }

    bindEvents() {
        // Voice button
        const voiceButton = document.getElementById('voiceBtn');
        if (voiceButton) {
            voiceButton.addEventListener('click', () => this.toggleVoice());
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                this.sendMessage();
            }
            if (e.key === 'Escape' && this.isListening) {
                this.stopListening();
            }
            // Close mobile menu with Escape key
            if (e.key === 'Escape') {
                const navMenu = document.querySelector('.nav-menu');
                const navToggle = document.querySelector('.nav-toggle');
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    const icon = navToggle?.querySelector('.material-icons');
                    if (icon) {
                        icon.textContent = 'menu';
                    }
                }
            }
        });
        
        // Handle orientation change for mobile devices
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                // Recalculate viewport height for mobile browsers
                const vh = window.innerHeight * 0.01;
                document.documentElement.style.setProperty('--vh', `${vh}px`);
            }, 100);
        });
        
        // Set initial viewport height
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }

    // Language selection and persistence
    initLanguageControls() {
        // Create floating language selector if not present
        if (document.getElementById('tripify-lang-picker')) return;
        const picker = document.createElement('div');
        picker.id = 'tripify-lang-picker';
        picker.style.cssText = `
            position: fixed; bottom: 20px; right: 20px; z-index: 10000;
            background: rgba(255,255,255,0.95); backdrop-filter: blur(8px);
            border: 1px solid rgba(0,0,0,0.08); border-radius: 12px; padding: 8px 12px;
            box-shadow: 0 6px 18px rgba(0,0,0,0.12); display: flex; align-items: center; gap: 8px;
            font-family: inherit; color: #111827;
        `;
        picker.innerHTML = `
            <span class="material-icons" style="font-size: 18px; color: var(--primary-color);">translate</span>
            <select id="tripify-lang-select" style="border: none; outline: none; background: transparent; font-weight: 600;">
                ${this.supportedLanguages.map(l => `<option value="${l.code}" ${l.code === this.currentLanguage ? 'selected' : ''}>${l.label}</option>`).join('')}
            </select>
        `;
        document.body.appendChild(picker);
        const select = document.getElementById('tripify-lang-select');
        select.addEventListener('change', (e) => {
            this.manualLanguage = true;
            this.setLanguage(e.target.value);
        });
    }

    getStoredLanguage() {
        try { return localStorage.getItem('tripify_lang') || null; } catch (_) { return null; }
    }

    setLanguage(langCode) {
        this.currentLanguage = langCode;
        try { localStorage.setItem('tripify_lang', langCode); } catch (_) {}
        if (this.recognition) this.recognition.lang = langCode;
        this.showNotification(this.getLocalizedText('language_set', langCode), 'info');
        const select = document.getElementById('tripify-lang-select');
        if (select && select.value !== langCode) {
            select.value = langCode;
        }
        // Apply translations globally when language changes
        try { if (window.TripifyI18n) window.TripifyI18n.apply(langCode); } catch(_) {}
    }

    // Rough language detection based on script ranges and common words
    detectLanguageFromText(text) {
        if (!text) return null;
        // Unicode script ranges
        const s = text;
        if (/\p{Script=Devanagari}/u.test(s)) return 'hi-IN'; // Hindi/Marathi (default Hindi)
        if (/\p{Script=Bengali}/u.test(s)) return 'bn-IN';
        // Assamese uses Bengali script as well, detect via common words
        if (/\b(নমস্কাৰ|আজি|অসম|গুৱাহাটী)\b/u.test(s)) return 'as-IN';
        if (/\p{Script=Gurmukhi}/u.test(s)) return 'pa-IN';
        if (/\p{Script=Tamil}/u.test(s)) return 'ta-IN';
        if (/\p{Script=Telugu}/u.test(s)) return 'te-IN';
        if (/\p{Script=Gujarati}/u.test(s)) return 'gu-IN';
        if (/\p{Script=Kannada}/u.test(s)) return 'kn-IN';
        if (/\p{Script=Malayalam}/u.test(s)) return 'ml-IN';
        if (/\p{Script=Oriya}/u.test(s)) return 'or-IN';
        if(/[\u0600-\u06FF]/.test(s)) return 'ur-IN';
        // Additional heuristics
        // Nepali (Devanagari) keywords
        if(/\b(नेपाल|नेपाली|काठमाडौं)\b/u.test(s)) return 'ne-NP';
        // Sinhala
        if(/\p{Script=Sinhala}/u.test(s)) return 'si-LK';
        // Tibetan
        if(/\p{Script=Tibetan}/u.test(s)) return 'bo-CN';
        // Sindhi heuristics (Arabic/Devanagari words)
        if(/\b(سنڌ|سندھ)\b/u.test(s)) return 'sd-IN';
        if(/\b(सिन्ध|सिन्धी)\b/u.test(s)) return 'sd-IN';
        // Keyword heuristics
        const lower = s.toLowerCase();
        if (/(namaste|hindi|bharat)/i.test(lower)) return 'hi-IN';
        return 'en-IN';
    }

    getLocalizedText(key, lang) {
        const t = {
            'language_set': {
                'en-IN': 'Language set',
                'hi-IN': 'भाषा सेट हो गई',
                'bn-IN': 'ভাষা সেট হয়েছে',
                'ta-IN': 'மொழி அமைக்கப்பட்டது',
                'te-IN': 'భాష సెట్ చేయబడింది',
                'mr-IN': 'भाषा सेट करण्यात आली',
                'gu-IN': 'ભાષા સેટ થઈ ગઈ',
                'kn-IN': 'ಭಾಷೆ ಹೊಂದಿಸಲಾಗಿದೆ',
                'ml-IN': 'ഭാഷ ക്രമീകരിച്ചു',
                'pa-IN': 'ਭਾਸ਼ਾ ਸੈੱਟ ਕੀਤੀ ਗਈ',
                'ur-IN': 'زبان سیٹ ہو گئی'
            },
            'listening': {
                'en-IN': 'Listening... say a travel query',
                'hi-IN': 'सुन रहा हूँ... यात्रा से जुड़ा सवाल पूछें',
                'bn-IN': 'শোনা হচ্ছে... ভ্রমণ সম্পর্কিত কিছু বলুন',
                'ta-IN': 'கேட்கிறேன்... பயணம் குறித்த கேள்வி கேளுங்கள்',
                'te-IN': 'వింటున్నాను... ప్రయాణంపై ఏదైనా అడగండి',
                'mr-IN': 'ऐकतोय... प्रवासाबद्दल काही विचारा',
                'gu-IN': 'સાંભળું છું... પ્રવાસ અંગે પૂછો',
                'kn-IN': 'ಕೇಳುತ್ತಿದ್ದೇನೆ... ಪ್ರವಾಸ ಬಗ್ಗೆ ಕೇಳಿ',
                'ml-IN': 'ശ്രദ്ധിക്കുന്നു... യാത്രയെ കുറിച്ച് ചോദിക്കൂ',
                'pa-IN': 'ਸੁਣ ਰਿਹਾ ਹਾਂ... ਯਾਤਰਾ ਬਾਰੇ ਪੁੱਛੋ',
                'ur-IN': 'سن رہا ہوں... سفر سے متعلق سوال کریں'
            }
        };
        return (t[key] && (t[key][lang] || t[key]['en-IN'])) || 'OK';
    }

    toggleVoice() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (!this.recognition) {
            this.showNotification('Voice recognition not supported in this browser. Try Chrome or Edge.', 'error');
            return;
        }

        this.isListening = true;
        const voiceBtn = document.getElementById('voiceBtn');
        const voiceStatus = document.getElementById('voiceStatus');
        
        if (voiceBtn) {
            voiceBtn.classList.add('listening');
            voiceBtn.innerHTML = '<span class="material-icons">stop</span>';
        }
        
        if (voiceStatus) {
            voiceStatus.textContent = this.getLocalizedText('listening', this.currentLanguage);
        }
        
        this.recognition.start();
    }

    stopListening() {
        this.isListening = false;
        const voiceBtn = document.getElementById('voiceBtn');
        const voiceStatus = document.getElementById('voiceStatus');
        
        if (voiceBtn) {
            voiceBtn.classList.remove('listening');
            voiceBtn.innerHTML = '<span class="material-icons">mic</span>';
        }
        
        if (voiceStatus) {
            voiceStatus.textContent = 'Tap to use voice commands';
        }
        
        if (this.recognition) {
            this.recognition.stop();
        }
    }

    handleVoiceCommand(transcript, langCode = this.currentLanguage) {
        console.log('Voice command:', transcript);
        
        // Add voice command to chat if chat exists
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            this.addMessage(`🎤 ${transcript}`, 'user');
        }

        // Always log transcript
        this.appendTranscript('user', transcript);

        const response = this.getAIResponseLocalized(transcript, langCode);
            setTimeout(() => {
            if (chatMessages) {
                this.addMessage(response, 'ai');
        }
            this.appendTranscript('ai', response.replace(/\*\*/g, ''));
            this.speak(response.replace(/\*\*/g, '').replace(/🏰|🚤|🏖️|⛰️|🍛|🎭|🚂|💰|🏔️|🕌/g, ''), langCode);
        }, 800);

        // Handle navigation commands
        const lc = transcript.toLowerCase();
        if (/(plan trip|trip planner|यात्रा योजना|योजना|यात्रा|go to plan|plan page|go plan|open plan)/i.test(lc)) {
            window.location.href = 'trip-planner.html';
        } else if (/(cultural guide|culture|संस्कृति|সাংস্কৃতিক|സംസ്കാരം|go culture guide|go to culture|open cultural guide)/i.test(lc)) {
            window.location.href = 'cultural-guide.html';
        } else if (/(voice assistant|voice|आवाज|ভয়েস|വോയിസ്)/i.test(lc)) {
            window.location.href = 'voice-assistant.html';
        } else if (/(map|maps|go to map|go to maps|open map|navigation|navigate)/i.test(lc)) {
            window.location.href = 'map.html';
        } else if (/(search page|open search|go to search|search\s+for\s+|search\s+)(.+)?/i.test(lc)) {
            // Try to extract city after the word 'search'
            let city = null;
            const m1 = lc.match(/(?:go to\s+)?search(?:\s+page)?(?:\s+for|\s+about)?\s+([a-zA-Z\s]+)$/i);
            const m2 = lc.match(/search\s+for\s+([a-zA-Z\s]+)/i);
            const m3 = lc.match(/search\s+([a-zA-Z\s]+)/i);
            if (m1 && m1[1]) city = m1[1].trim();
            else if (m2 && m2[1]) city = m2[1].trim();
            else if (m3 && m3[1]) city = m3[1].trim();
            if (city) {
                const q = encodeURIComponent(city.replace(/\s+/g, ' ').trim());
                window.location.href = `destination-search.html?q=${q}`;
            } else {
                window.location.href = 'destination-search.html';
            }
        } else if (/(home|होम|হোম|ഹോം)/i.test(lc)) {
            window.location.href = 'index.html';
        }

        // If user just said a city name without saying 'search', auto-open Destination Search for that city
        const cityDetected = this.extractCityFromText(transcript);
        if (cityDetected) {
            const q = encodeURIComponent(cityDetected);
            window.location.href = `destination-search.html?q=${q}`;
            return;
        }

        // Trip intent extraction (multilingual) -> redirect with prefill params
        const trip = this.extractTripParams(transcript, langCode);
        if (trip && (trip.region || trip.duration)) {
            const params = new URLSearchParams(trip).toString();
            window.location.href = `trip-planner.html?${params}`;
        }

        // Country info + rough plan in current language
        const country = this.extractCountryName(transcript);
        if (country && document.getElementById('chatMessages')) {
            const info = this.getCountryInfoLocalized(country, langCode);
            setTimeout(() => {
                this.addMessage(info, 'ai');
                this.speak(info.replace(/\*\*/g, ''), langCode);
            }, 400);
        }
    }

    async sendMessage() {
        const chatInput = document.getElementById('chatInput');
        const message = chatInput?.value.trim();
        
        if (!message) return;
        
        this.addMessage(message, 'user');
        chatInput.value = '';
        chatInput.style.height = 'auto';
        
        // Show typing indicator
        this.showTypingIndicator();

        // Decide path: Gemini if key set, else simulator
        const apiKey = this.getGeminiKey();
        try {
            if (apiKey) {
                // maintain short history (last 6 turns + system)
                this.chatHistory.push({ role: 'user', content: message });
                const trimmed = [this.chatHistory[0], ...this.chatHistory.slice(-12)];
                const aiText = await this.callGemini(trimmed, this.currentLanguage, apiKey);
                this.hideTypingIndicator();
                const safeText = aiText || 'Sorry, I could not get a response right now.';
                this.addMessage(safeText, 'ai');
                this.chatHistory.push({ role: 'assistant', content: safeText });
                this.speak(safeText.replace(/\*\*/g, '').replace(/🏰|🚤|🏖️|⛰️|🍛|🎭|🚂|💰|🏔️|🕌/g, ''), this.currentLanguage);
            } else {
                // Fallback simulator
                setTimeout(() => {
                    this.hideTypingIndicator();
                    const response = this.getAIResponseLocalized(message, this.currentLanguage);
                    this.addMessage(response, 'ai');
                    this.speak(response.replace(/\*\*/g, '').replace(/🏰|🚤|🏖️|⛰️|🍛|🎭|🚂|💰|🏔️|🕌/g, ''), this.currentLanguage);
                    this.showNotification('Tip: Set your Gemini API key to enable live AI answers.', 'info');
                }, 800);
            }
        } catch (err) {
            console.error('Gemini error', err);
            this.hideTypingIndicator();
            const response = this.getAIResponseLocalized(message, this.currentLanguage);
            this.addMessage(response + '\n\n(Shown fallback while Gemini was unavailable)', 'ai');
        }
    }

    getGeminiKey() {
        try { return (localStorage.getItem('gemini_api_key') || '').trim(); } catch(_) { return ''; }
    }

    async callGemini(messages, langCode, apiKey) {
        // Map our history to Gemini content format
        const contents = messages
            .filter(m => m.role !== 'system')
            .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));

        // Put a system-style instruction at top
        const systemInstruction = {
            role: 'user',
            parts: [{ text: `You are Tripify-AI, an Indian travel assistant. Answer in ${langCode === 'hi-IN' ? 'Hindi' : 'English'} unless the user language is clearly different. Keep answers concise with bullet points where useful. Avoid unsafe advice.` }]
        };
        const payload = { contents: [systemInstruction, ...contents] };

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${encodeURIComponent(apiKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
        return text.trim();
    }

    // Extract basic trip parameters from free-form speech (Hindi/English keywords)
    extractTripParams(text, langCode = this.currentLanguage) {
        if (!text) return null;
        const t = text.toLowerCase();
        const result = {};
        // duration: digits or common words
        const numMatch = t.match(/(\d{1,2})\s*(दिन|din|day|days)/);
        if (numMatch) result.duration = numMatch[1];
        const wordDur = [
            { r: /(तीन|teen|three)/, v: '3' },
            { r: /(पाँच|पांच|paanch|five)/, v: '5' },
            { r: /(सात|saat|seven)/, v: '7' },
            { r: /(दस|das|ten)/, v: '10' },
            { r: /(चौदह|chaudah|fourteen)/, v: '14' },
            { r: /(इक्कीस|ikkees|twenty\s*one|21)/, v: '21' }
        ];
        if (!result.duration) {
            for (const w of wordDur) { if (w.r.test(t)) { result.duration = w.v; break; } }
        }
        // region from keywords
        if (/(rajasthan|jaipur|udaipur|jaisalmer|उत्तर|उत्तरी|राजस्थान)/.test(t)) result.region = 'north';
        if (/(himachal|shimla|manali|धर्मशाला)/.test(t)) result.region = 'north';
        if (/(kerala|kochi|munnar|alapp|केरल)/.test(t)) result.region = 'south';
        if (/(tamil nadu|chennai|pondicherry|तमिल|चेन्नई)/.test(t)) result.region = 'south';
        if (/(goa|mumbai|maharashtra|gujarat|पश्चिम|गोवा|मुंबई)/.test(t)) result.region = 'west';
        if (/(kolkata|bengal|odisha|bhubaneswar|पूर्व|कोलकाता|ओडिशा|उड़ीसा)/.test(t)) result.region = 'east';
        // budget
        if (/(budget|सस्ता|कम खर्च)/.test(t)) result.budget = 'budget';
        if (/(medium|मध्यम)/.test(t)) result.budget = 'medium';
        if (/(luxury|लग्जरी|महंगा)/.test(t)) result.budget = 'luxury';
        if (/(premium|प्रीमियम)/.test(t)) result.budget = 'premium';
        return Object.keys(result).length ? result : null;
    }

    extractCountryName(text) {
        if (!text) return null;
        const t = text.toLowerCase();
        const countries = [
            'india','japan','france','italy','thailand','nepal','bhutan','sri lanka','indonesia','uae','dubai','singapore','usa','america','canada','spain','germany','uk','england','australia','switzerland','turkey','vietnam','malaysia','china','oman','qatar','bali'
        ];
        for (const c of countries) {
            if (t.includes(c)) return c;
        }
        // Hindi cues like "भारत", "जापान" etc (limited set)
        const hiMap = {
            'भारत':'india','जापान':'japan','फ्रांस':'france','इटली':'italy','थाईलैंड':'thailand','नेपाल':'nepal','भूटान':'bhutan','श्रीलंका':'sri lanka','इंडोनेशिया':'indonesia','सिंगापुर':'singapore','अमेरिका':'usa','कनाडा':'canada','स्पेन':'spain','जर्मनी':'germany','इंग्लैंड':'england','ऑस्ट्रेलिया':'australia','स्विट्जरलैंड':'switzerland','तुर्की':'turkey','वियतनाम':'vietnam','मलेशिया':'malaysia','दुबई':'dubai'};
        for (const [k,v] of Object.entries(hiMap)) {
            if (t.includes(k)) return v;
        }
        return null;
    }

    // Detect Indian city or state names in English/Hindi and return normalized city token
    extractCityFromText(text) {
        if (!text) return null;
        const t = text.toLowerCase();
        // English city/state list (expandable)
        const cities = [
            'delhi','new delhi','mumbai','bombay','goa','jaipur','agra','udaipur','varanasi','bengaluru','bangalore','chennai','kolkata','calcutta','hyderabad','pune','ahmedabad','kochi','cochin','munnar','alleppey','alappuzha','darjeeling','rishikesh','shimla','manali','dharamshala','jaisalmer','jodhpur','kerala','rajasthan','kashmir','amritsar','ayodhya','lucknow','indore','surat','patna','bhopal','guwahati','shillong'
        ];
        for (const c of cities) {
            if (t.includes(c)) return c.replace('new delhi','delhi').replace('bombay','mumbai').replace('calcutta','kolkata').replace('cochin','kochi').replace('bangalore','bengaluru');
        }
        // Hindi/Devanagari mappings
        const hiMap = {
            'दिल्ली':'delhi','नई दिल्ली':'delhi','मुंबई':'mumbai','बॉम्बे':'mumbai','गोवा':'goa','जयपुर':'jaipur','आगरा':'agra','उदयपुर':'udaipur','वाराणसी':'varanasi','बेंगलुरु':'bengaluru','बैंगलोर':'bengaluru','चेन्नई':'chennai','कोलकाता':'kolkata','हैदराबाद':'hyderabad','पुणे':'pune','अहमदाबाद':'ahmedabad','कोच्चि':'kochi','कोचीन':'kochi','मुन्नार':'munnar','अलप्पुझा':'alappuzha','अलेप्पी':'alappuzha','दार्जिलिंग':'darjeeling','ऋषिकेश':'rishikesh','शिमला':'shimla','मनाली':'manali','धर्मशाला':'dharamshala','जैसलमेर':'jaisalmer','जोधपुर':'jodhpur','केरल':'kerala','राजस्थान':'rajasthan','कश्मीर':'kashmir','अमृतसर':'amritsar','अयोध्या':'ayodhya','लखनऊ':'lucknow'
        };
        for (const [k,v] of Object.entries(hiMap)) {
            if (t.includes(k)) return v;
        }
        return null;
    }

    getCountryInfoLocalized(country, langCode = this.currentLanguage) {
        const titleCase = (s) => s.split(' ').map(w => w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
        const name = titleCase(country);
        if (langCode === 'hi-IN') {
            return `🌍 **${name} के बारे में जानकारी**\n\n` +
            `• सर्वश्रेष्ठ समय: मौसम और भीड़ के अनुसार 3-4 महीने चुनें\n` +
            `• बजट रेंज: उड़ान + होटल आपके शहर पर निर्भर करेगा\n` +
            `• वीज़ा/डॉक्यूमेंट: पासपोर्ट वैधता 6 माह, वीज़ा नियम जांचें\n\n` +
            `🗺️ **5 दिन की रूपरेखा**\n` +
            `- Day 1: आगमन, सिटी सेंटर और स्थानीय भोजन\n` +
            `- Day 2: मुख्य ऐतिहासिक/प्राकृतिक आकर्षण\n` +
            `- Day 3: संस्कृति/म्यूज़ियम/स्थानीय बाज़ार\n` +
            `- Day 4: पास का डे-ट्रिप या एडवेंचर गतिविधि\n` +
            `- Day 5: खरीदारी, विश्राम और प्रस्थान\n\n` +
            `✈️ टिप: पहले शहर में 2-3 रातें, दूसरे में 2 रातें रखें।`; 
        }
        return `🌍 **About ${name}**\n\n` +
               `• Best time: pick 3-4 good months for weather/crowds\n` +
               `• Budget: flight + stay varies by origin city\n` +
               `• Visa/docs: 6-month passport validity; check visa rules\n\n` +
               `🗺️ **5-day rough plan**\n` +
               `- Day 1: Arrival, city center and local food\n` +
               `- Day 2: Top historic/nature highlights\n` +
               `- Day 3: Culture/museums/local markets\n` +
               `- Day 4: Nearby day trip or adventure\n` +
               `- Day 5: Shopping, relax, depart\n\n` +
               `✈️ Tip: Split 2-3 nights in the first city, 2 nights in the second.`;
    }

    addMessage(message, type) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        if (type === 'ai') {
            messageDiv.innerHTML = `<strong>Tripify-AI:</strong> ${message}`;
        } else {
            messageDiv.innerHTML = `<strong>You:</strong> ${message}`;
        }
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const typingDiv = document.createElement('div');
        typingDiv.className = 'message ai-message typing-indicator';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = '<strong>Tripify-AI:</strong> <span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>';
        
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add typing animation CSS if not present
        if (!document.querySelector('#typing-animation-style')) {
            const style = document.createElement('style');
            style.id = 'typing-animation-style';
            style.textContent = `
                .typing-dots span {
                    animation: typing 1.4s infinite;
                    animation-fill-mode: both;
                }
                .typing-dots span:nth-child(2) {
                    animation-delay: 0.2s;
                }
                .typing-dots span:nth-child(3) {
                    animation-delay: 0.4s;
                }
                @keyframes typing {
                    0%, 60%, 100% {
                        transform: translateY(0);
                        opacity: 0.4;
                    }
                    30% {
                        transform: translateY(-10px);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    getAIResponse(query) {
        const responses = [
            "🏰 **Rajasthan Heritage**: Rajasthan, the 'Land of Kings', showcases India's royal heritage with magnificent palaces, vibrant desert landscapes, and rich cultural traditions. Must-visit destinations include Jaipur's Pink City with its Hawa Mahal and City Palace, Udaipur's romantic lakes and palaces, Jaisalmer's golden sandstone fort rising from the Thar Desert, and Jodhpur's blue city dominated by Mehrangarh Fort.",
            
            "🚤 **Kerala Backwaters**: Kerala's backwaters offer a unique ecosystem of interconnected canals, rivers, and lakes. Experience traditional houseboat cruises through Alleppey, Kumarakom, and Kollam, surrounded by coconut palms, paddy fields, and spice plantations. Best time to visit is October to March.",
            
            "🏖️ **Goa Beaches**: Goa's coastline offers diverse experiences - North Goa features lively beaches like Baga, Calangute, and Anjuna with vibrant nightlife. South Goa provides tranquil spots like Palolem, Agonda, and Colva with pristine sands and peaceful atmosphere.",
            
            "⛰️ **Himachal Hill Stations**: Himachal Pradesh's hill stations offer respite with cool mountain air and stunning Himalayan views. Shimla features colonial architecture, Manali provides adventure sports and apple orchards, while Dharamshala offers Tibetan culture and trekking opportunities.",
            
            "🍛 **Indian Cuisine**: India's culinary diversity reflects its cultural richness. North India offers rich gravies and tandoor dishes, South India features rice-based meals and coconut curries. Try regional specialties like Rajasthani dal baati, Bengali fish curry, Gujarati thali, and Hyderabadi biryani.",
            
            "🎭 **Cultural Festivals**: India celebrates numerous festivals - Diwali illuminates the country, Holi brings colorful celebrations, and regional festivals include Durga Puja in Bengal, Onam in Kerala, Baisakhi in Punjab, and Ganesh Chaturthi in Maharashtra.",
            
            "🚂 **Train Travel**: Indian Railways connects every corner of the country. Experience different classes from budget sleeper to luxury AC coaches. Scenic routes include the Darjeeling Toy Train, Konkan Railway, and Palace on Wheels luxury train through Rajasthan.",
            
            "💰 **Budget Tips**: India offers excellent value - street food costs ₹20-100, local restaurants ₹100-300 per meal. Budget accommodations range from ₹300-1500. Use local transport, bargain at markets, and consider homestays for authentic experiences.",
            
            "🏔️ **Adventure Activities**: India offers diverse adventures - trekking in Himalayas, river rafting in Rishikesh, scuba diving in Andaman Islands, paragliding in Bir Billing, wildlife safaris in national parks, and desert camping in Rajasthan.",
            
            "🕌 **Heritage Sites**: India has 40 UNESCO World Heritage Sites including Taj Mahal, Red Fort, Ajanta and Ellora Caves, Khajuraho temples, Hampi ruins, and Konark Sun Temple. These showcase India's rich history spanning ancient civilizations to colonial periods."
        ];
        
        // Simple keyword matching for demo
        const lowerQuery = query.toLowerCase();
        
        if (lowerQuery.includes('rajasthan') || lowerQuery.includes('palace') || lowerQuery.includes('desert')) {
            return responses[0];
        } else if (lowerQuery.includes('kerala') || lowerQuery.includes('backwater') || lowerQuery.includes('houseboat')) {
            return responses[1];
        } else if (lowerQuery.includes('goa') || lowerQuery.includes('beach')) {
            return responses[2];
        } else if (lowerQuery.includes('himachal') || lowerQuery.includes('hill station') || lowerQuery.includes('mountain')) {
            return responses[3];
        } else if (lowerQuery.includes('food') || lowerQuery.includes('cuisine') || lowerQuery.includes('eat')) {
            return responses[4];
        } else if (lowerQuery.includes('festival') || lowerQuery.includes('culture') || lowerQuery.includes('tradition')) {
            return responses[5];
        } else if (lowerQuery.includes('train') || lowerQuery.includes('railway') || lowerQuery.includes('transport')) {
            return responses[6];
        } else if (lowerQuery.includes('budget') || lowerQuery.includes('cheap') || lowerQuery.includes('money')) {
            return responses[7];
        } else if (lowerQuery.includes('adventure') || lowerQuery.includes('trek') || lowerQuery.includes('activity')) {
            return responses[8];
        } else if (lowerQuery.includes('heritage') || lowerQuery.includes('monument') || lowerQuery.includes('history')) {
            return responses[9];
        }
        
        // Default response
        return "🇮🇳 **Welcome to Tripify-AI!** I'm your intelligent travel companion for exploring incredible Bharat. I can help you plan trips, discover destinations, learn about culture, find budget options, and much more. What would you like to know about traveling in India?";
    }

    getAIResponseLocalized(query, langCode = this.currentLanguage) {
        const lower = (query || '').toLowerCase();
        // Category detection with multilingual/transliteration keywords
        const isRajasthan = /(rajasthan|palace|desert|राजस्थान|महल|रेगिस्तान)/i.test(lower);
        const isKerala = /(kerala|backwater|houseboat|केरल|हाउसबोट|बैकवाटर)/i.test(lower);
        const isGoa = /(goa|beach|गोआ|समुद्र|बीच)/i.test(lower);
        const isHimachal = /(himachal|hill station|mountain|हिमाचल|पहाड़|हिल स्टेशन)/i.test(lower);
        const isFood = /(food|cuisine|eat|खाना|व्यंजन|खाने)/i.test(lower);
        const isFest = /(festival|culture|tradition|त्योहार|संस्कृति|परंपरा)/i.test(lower);
        const isTrain = /(train|railway|transport|रेल|ट्रेन|यातायात)/i.test(lower);
        const isBudget = /(budget|cheap|money|सस्ता|बजट|खर्च)/i.test(lower);
        const isAdventure = /(adventure|trek|activity|रोमांच|ट्रेक|गतिविधि)/i.test(lower);
        const isHeritage = /(heritage|monument|history|विरासत|स्मारक|इतिहास)/i.test(lower);

        if (langCode === 'hi-IN') {
            const hi = [
                "🏰 राजस्थान विरासत: राजस्थान 'राजाओं की भूमि' अपनी भव्य हवेलियों, रेतीले मरुस्थलों और समृद्ध संस्कृति के लिए प्रसिद्ध है। जयपुर, उदयपुर, जैसलमेर और जोधपुर अवश्य देखें।",
                "🚤 केरल बैकवाटर्स: अलप्पुझा, कुमारकोम और कोल्लम में हाउसबोट क्रूज़ का अनुभव लें। अक्टूबर से मार्च घूमने का सबसे अच्छा समय है।",
                "🏖️ गोवा बीच: उत्तर गोवा में चहल-पहल और नाइटलाइफ़, दक्षिण गोवा में शांति और सुकून। बागा, कलंगुटे और पालोलेम ज़रूर जाएँ।",
                "⛰️ हिमाचल हिल स्टेशन: शिमला, मनाली और धर्मशाला ठंडी हवा और शानदार पहाड़ी नज़ारों के लिए मशहूर हैं।",
                "🍛 भारतीय भोजन: उत्तर भारत के समृद्ध ग्रेवी व्यंजन और दक्षिण के नारियल आधारित करी—राजस्थानी दाल-बाती, बंगाली मछली, गुजराती थाली, हैदराबादी बिरयानी आज़माएँ।",
                "🎭 सांस्कृतिक उत्सव: दिवाली, होली, दुर्गा पूजा, ओणम, बैसाखी और गणेशोत्सव भारत की विविधता दिखाते हैं।",
                "🚂 ट्रेन यात्रा: दार्जिलिंग टॉय ट्रेन, कोंकण रेलवे और पैलेस ऑन व्हील्स जैसी यादगार रूट्स का अनुभव लें।",
                "💰 बजट टिप्स: स्ट्रीट फूड ₹20–100, रेस्तरां ₹100–300। स्थानीय परिवहन का उपयोग करें और सौदेबाज़ी करें।",
                "🏔️ रोमांचक गतिविधियाँ: हिमालय में ट्रेकिंग, ऋषिकेश में राफ्टिंग, अंदमान में स्कूबा डाइविंग, बिर-बिलिंग में पैराग्लाइडिंग।",
                "🕌 विरासत स्थल: ताजमहल, रेड फोर्ट, अजंता-एलोरा, खजुराहो, हम्पी और कोणार्क सूर्य मंदिर।"
            ];
            if (isRajasthan) return hi[0];
            if (isKerala) return hi[1];
            if (isGoa) return hi[2];
            if (isHimachal) return hi[3];
            if (isFood) return hi[4];
            if (isFest) return hi[5];
            if (isTrain) return hi[6];
            if (isBudget) return hi[7];
            if (isAdventure) return hi[8];
            if (isHeritage) return hi[9];
            return '🇮🇳 Tripify-AI में आपका स्वागत है! मैं आपकी यात्रा में मदद कर सकता/सकती हूँ — कहाँ जाना चाहेंगे?';
        }

        // Default to English responses if no localization yet
        return this.getAIResponse(query);
    }

    speak(text, langCode = this.currentLanguage) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = langCode;
            utterance.rate = 0.95;
            utterance.pitch = 1;
            // Pick best available voice for the language
            const pickVoice = () => {
                const voices = window.speechSynthesis.getVoices();
                if (voices && voices.length) {
                    const exact = voices.find(v => v.lang?.toLowerCase() === langCode.toLowerCase());
                    const base = langCode.split('-')[0].toLowerCase();
                    const partial = voices.find(v => v.lang?.toLowerCase().startsWith(base));
                    utterance.voice = exact || partial || undefined;
                }
                window.speechSynthesis.speak(utterance);
            };
            if (window.speechSynthesis.getVoices().length === 0) {
                window.speechSynthesis.onvoiceschanged = () => pickVoice();
            }
            pickVoice();
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : '#10b981'};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
        
        // Add animation CSS if not present
        if (!document.querySelector('#notification-animation-style')) {
            const style = document.createElement('style');
            style.id = 'notification-animation-style';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Trip Planning Functions
    generateItinerary(formData) {
        const destinations = {
            'north': ['Delhi', 'Agra', 'Jaipur', 'Rishikesh', 'Shimla'],
            'south': ['Bangalore', 'Mysore', 'Kochi', 'Munnar', 'Chennai'],
            'west': ['Mumbai', 'Goa', 'Udaipur', 'Jaisalmer', 'Pune'],
            'east': ['Kolkata', 'Darjeeling', 'Bhubaneswar', 'Gangtok', 'Shillong']
        };
        
        const region = formData.get('region') || 'north';
        const duration = parseInt(formData.get('duration')) || 7;
        const budget = formData.get('budget') || 'medium';
        
        const selectedDestinations = destinations[region].slice(0, Math.min(duration / 2, 4));
        
        return {
            title: `${duration}-Day ${region.charAt(0).toUpperCase() + region.slice(1)} India Adventure`,
            destinations: selectedDestinations,
            duration: duration,
            budget: budget,
            itinerary: this.generateDailyItinerary(selectedDestinations, duration)
        };
    }
    
    generateDailyItinerary(destinations, duration) {
        const activities = [
            'Visit local temples and monuments',
            'Explore traditional markets',
            'Try authentic local cuisine',
            'Take guided heritage walk',
            'Visit museums and cultural centers',
            'Enjoy local performances',
            'Shop for handicrafts',
            'Experience local transportation'
        ];
        
        const itinerary = [];
        const daysPerDestination = Math.ceil(duration / destinations.length);
        
        destinations.forEach((destination, index) => {
            const startDay = index * daysPerDestination + 1;
            const endDay = Math.min(startDay + daysPerDestination - 1, duration);
            
            for (let day = startDay; day <= endDay; day++) {
                const dayActivities = activities.slice(0, 3).map(activity => 
                    activity.replace('local', destination.toLowerCase())
                );
                
                itinerary.push({
                    day: day,
                    destination: destination,
                    activities: dayActivities
                });
            }
        });
        
        return itinerary;
    }
}

// Transcript panel helpers
TripifyApp.prototype.initTranscriptPanel = function() {
    if (document.getElementById('tripify-transcript')) return;
    const panel = document.createElement('div');
    panel.id = 'tripify-transcript';
    panel.style.cssText = `
        position: fixed; bottom: 90px; right: 20px; z-index: 9999;
        width: 320px; max-height: 40vh; overflow: auto; padding: 10px;
        background: rgba(255,255,255,0.96); backdrop-filter: blur(8px);
        border: 1px solid rgba(0,0,0,0.08); border-radius: 12px;
        box-shadow: 0 10px 24px rgba(0,0,0,0.12); display: none;
    `;
    panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <strong style="color:#111827; font-family: 'Poppins', sans-serif;">Voice Transcript</strong>
            <button id="tripify-transcript-close" style="background:none; border:none; cursor:pointer; color:#6b7280; font-size:18px;">×</button>
        </div>
        <div id="tripify-transcript-list" style="display:grid; gap:8px;"></div>
    `;
    document.body.appendChild(panel);
    document.getElementById('tripify-transcript-close').onclick = () => { panel.style.display = 'none'; };
};

TripifyApp.prototype.showTranscriptPanel = function() {
    const panel = document.getElementById('tripify-transcript');
    if (panel) panel.style.display = 'block';
};

TripifyApp.prototype.appendTranscript = function(role, text) {
    this.initTranscriptPanel();
    const list = document.getElementById('tripify-transcript-list');
    if (!list) return;
    const item = document.createElement('div');
    const bg = role === 'user' ? 'rgba(255, 107, 53, 0.08)' : 'rgba(16, 185, 129, 0.08)';
    const label = role === 'user' ? 'You' : 'Tripify-AI';
    item.style.cssText = `padding:8px 10px; border-radius:10px; background:${bg}; color:#111827;`;
    item.innerHTML = `<div style="font-weight:600; margin-bottom:4px;">${label}</div><div style="white-space:pre-wrap; line-height:1.4;">${text}</div>`;
    list.appendChild(item);
    while (list.children.length > 12) list.removeChild(list.firstChild);
    this.showTranscriptPanel();
};

TripifyApp.prototype.showOfflineStatus = function() {
    this.showNotification('📡 You are now offline. Some features may be limited.', 'warning');
};

TripifyApp.prototype.showOnlineStatus = function() {
    this.showNotification('🌐 You are back online! All features are now available.', 'success');
};

TripifyApp.prototype.showNotification = function(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'warning' ? '#f59e0b' : type === 'success' ? '#10b981' : '#3b82f6'};
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-size: 14px;
        max-width: 300px;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.tripifyApp = new TripifyApp();
    console.log('Tripify-AI Website Loaded');
    
    // Add offline/online event listeners
    window.addEventListener('online', () => {
        window.tripifyApp.isOffline = false;
        console.log('Back online!');
        if (window.tripifyApp.showOnlineStatus) {
            window.tripifyApp.showOnlineStatus();
        }
    });
    
    window.addEventListener('offline', () => {
        window.tripifyApp.isOffline = true;
        console.log('Gone offline!');
        if (window.tripifyApp.showOfflineStatus) {
            window.tripifyApp.showOfflineStatus();
        }
    });
});

// Global functions for backward compatibility
function toggleVoice() {
    if (window.tripifyApp) {
        window.tripifyApp.toggleVoice();
    }
}

function sendMessage() {
    if (window.tripifyApp) {
        window.tripifyApp.sendMessage();
    }
}

function askQuestion(question) {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.value = question;
        sendMessage();
    }
}
