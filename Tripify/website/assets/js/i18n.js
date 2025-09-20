// Simple client-side i18n utility for Tripify-AI
(function(){
  const dict = {
    'en-IN': {
      'nav.home': 'Home',
      'nav.plan': 'Plan',
      'nav.trip_planner': 'Trip Planner',
      'nav.voice': 'Voice',
      'nav.voice_assistant': 'Voice Assistant',
      'nav.search': 'Search',
      'nav.maps': 'Maps',
      'nav.about': 'About',

      'home.tagline': 'Your intelligent offline travel companion for exploring incredible Bharat',
      'home.voice.cta': 'Tap to use voice commands',

      'planner.header': 'Smart Trip Planner',
      'planner.sub': 'Create personalized itineraries with AI-powered recommendations for your perfect Indian adventure',
      'planner.plan_journey': 'Plan Your Journey',
      'planner.voice_fill': 'Voice Fill',
      'planner.generate': 'Generate My Perfect Itinerary',
      'planner.region': 'Preferred Region',
      'planner.duration': 'Trip Duration (Days)',
      'planner.budget': 'Budget Range (Per Person)',
      'planner.interests': 'Travel Interests (Select multiple)',
      'planner.cultural': 'Cultural Guide Integration',
      'planner.accommodation': 'Accommodation Preference',
      'planner.transport': 'Transportation Preference',
      'planner.special': 'Special Requirements or Preferences',
      'planner.print': 'Print Itinerary',
      'planner.generate_new': 'Generate New Plan',
      'planner.special.placeholder': 'Any specific requirements, accessibility needs, dietary restrictions, or special interests...',

      'voice.header': 'Voice Assistant',
      'voice.sub': 'Experience hands-free travel assistance with Hindi and English voice commands',
      'voice.lang_pref': 'Language Preference',
      'voice.try_commands': 'Try These Voice Commands',

      'about.header': 'About Tripify-AI',
      'map.header': 'Offline Maps & Navigation',
      'search.header': 'Discover India'
    },
    'hi-IN': {
      'nav.home': 'होम',
      'nav.plan': 'योजना',
      'nav.trip_planner': 'यात्रा योजना',
      'nav.voice': 'वॉइस',
      'nav.voice_assistant': 'वॉइस असिस्टेंट',
      'nav.search': 'खोज',
      'nav.maps': 'मैप्स',
      'nav.about': 'परिचय',

      'home.tagline': 'भारत की खोज के लिए आपका बुद्धिमान ऑफलाइन ट्रैवल साथी',
      'home.voice.cta': 'वॉइस कमांड के लिए टैप करें',

      'planner.header': 'स्मार्ट ट्रिप प्लानर',
      'planner.sub': 'एआई आधारित सिफारिशों के साथ अपनी परफेक्ट भारतीय यात्रा की योजना बनाएं',
      'planner.plan_journey': 'अपनी यात्रा योजना बनाएं',
      'planner.voice_fill': 'वॉइस फिल',
      'planner.generate': 'मेरी परफेक्ट यात्रा बनाएं',
      'planner.region': 'पसंदीदा क्षेत्र',
      'planner.duration': 'यात्रा अवधि (दिन)',
      'planner.budget': 'बजट (प्रति व्यक्ति)',
      'planner.interests': 'यात्रा रुचियाँ (एक से अधिक चुनें)',
      'planner.cultural': 'संस्कृतिक गाइड इंटीग्रेशन',
      'planner.accommodation': 'आवास वरीयता',
      'planner.transport': 'परिवहन वरीयता',
      'planner.special': 'विशेष आवश्यकताएँ या पसंद',
      'planner.print': 'यात्रा प्रिंट करें',
      'planner.generate_new': 'नयी योजना बनाएं',
      'planner.special.placeholder': 'कोई विशेष आवश्यकताएँ, एक्सेसिबिलिटी, डाइटरी प्रतिबंध या खास रुचियाँ...',

      'voice.header': 'वॉइस असिस्टेंट',
      'voice.sub': 'हिंदी और अंग्रेजी वॉइस कमांड के साथ हैंड्स-फ्री सहायता',
      'voice.lang_pref': 'भाषा वरीयता',
      'voice.try_commands': 'इन वॉइस कमांड को आज़माएँ',

      'about.header': 'ट्रिपिफाय-एआई के बारे में',
      'map.header': 'ऑफलाइन मैप्स और नेविगेशन',
      'search.header': 'भारत की खोज'
    }
  };

  function apply(lang){
    const d = dict[lang] || dict['en-IN'];
    // Replace text of elements with data-i18n="key"
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key && d[key]) {
        // Preserve icons inside buttons/links
        const icon = el.querySelector && el.querySelector('.material-icons');
        if (icon && el.childNodes.length > 1) {
          // Replace text node after icon
          // Clear and rebuild simple content: [icon][space][text]
          el.innerHTML = '';
          el.appendChild(icon);
          el.appendChild(document.createTextNode(' ' + d[key]));
        } else {
          el.textContent = d[key];
        }
      }
    });

    // Translate placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key && d[key]) el.setAttribute('placeholder', d[key]);
    });

    // Translate input/button values
    document.querySelectorAll('[data-i18n-value]').forEach(el => {
      const key = el.getAttribute('data-i18n-value');
      if (key && d[key]) el.setAttribute('value', d[key]);
    });

    // Fallbacks: translate common navigation links by href
    const navMap = [
      { sel: "a[href*='index.html']", key: 'nav.home' },
      { sel: "a[href*='trip-planner.html']", key: 'nav.trip_planner' },
      { sel: "a[href*='voice-assistant.html']", key: 'nav.voice_assistant' },
      { sel: "a[href*='destination-search.html']", key: 'nav.search' },
      { sel: "a[href*='map.html']", key: 'nav.maps' },
      { sel: "a[href*='about.html']", key: 'nav.about' }
    ];
    navMap.forEach(m => {
      document.querySelectorAll(m.sel).forEach(a => {
        // Keep any icons within the link
        const icon = a.querySelector('.material-icons');
        if (icon) {
          a.innerHTML = '';
          a.appendChild(icon);
          a.appendChild(document.createTextNode(' ' + (d[m.key] || a.textContent.trim())));
        } else {
          a.textContent = d[m.key] || a.textContent.trim();
        }
      });
    });

    // Translate common headers when present
    const headerMap = [
      { sel: '.page-subtitle', key: 'home.tagline' },
      { sel: '.page-title[data-page="planner"]', key: 'planner.header' },
      { sel: '.page-title[data-page="voice"]', key: 'voice.header' },
      { sel: '.page-title[data-page="about"]', key: 'about.header' },
      { sel: '.page-title[data-page="map"]', key: 'map.header' },
      { sel: '.page-title[data-page="search"]', key: 'search.header' }
    ];
    headerMap.forEach(m => {
      const el = document.querySelector(m.sel);
      if (el && d[m.key]) {
        el.childNodes.forEach(n => { if (n.nodeType === Node.TEXT_NODE) n.remove(); });
        el.appendChild(document.createTextNode(d[m.key]));
      }
    });
  }

  window.TripifyI18n = { apply, dict };
})();
