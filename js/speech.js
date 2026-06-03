/**
 * SocietySync - Speech Recognition & Visitor Parsing Module
 * Integrates Web Speech API and parses Hinglish utterances for gate guards.
 */

(function (global) {
  'use strict';

  const SpeechHandler = {
    recognition: null,
    isListening: false,
    onResultCallback: null,
    onStatusCallback: null,

    init: function (onResult, onStatus) {
      this.onResultCallback = onResult;
      this.onStatusCallback = onStatus;

      // Check browser support (best in Chrome)
      const SpeechRecognition = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        // Support English and Indian English/Hindi pronunciations
        this.recognition.lang = 'hi-IN'; // Fallback / multilingual support

        this.recognition.onstart = () => {
          this.isListening = true;
          if (this.onStatusCallback) this.onStatusCallback('Listening... Speak visitor details (e.g. "B-203 me Swiggy delivery")', true);
        };

        this.recognition.onend = () => {
          this.isListening = false;
          if (this.onStatusCallback) this.onStatusCallback('Tap Mic to Speak', false);
        };

        this.recognition.onerror = (event) => {
          console.error("Speech Recognition Error:", event.error);
          this.isListening = false;
          let message = 'Speech recognition failed.';
          if (event.error === 'not-allowed') {
            message = 'Microphone permission blocked. Please use numeric fallback or enable mic.';
          }
          if (this.onStatusCallback) this.onStatusCallback(message, false);
        };

        this.recognition.onresult = (event) => {
          const resultText = event.results[0][0].transcript;
          const parsed = this.parseUtterance(resultText);
          if (this.onResultCallback) {
            this.onResultCallback(resultText, parsed);
          }
        };
      } else {
        console.warn("Web Speech API not supported in this browser.");
      }
    },

    toggleListening: function () {
      if (!this.recognition) {
        if (this.onStatusCallback) {
          this.onStatusCallback('Browser does not support Web Speech API. Use keypad manual input.', false);
        }
        return;
      }

      if (this.isListening) {
        this.recognition.stop();
      } else {
        // Toggle language based on standard Indian voice commands
        // We will default to a bilingual mode by utilizing browser defaults or specific language codes
        this.recognition.lang = 'en-IN'; // Better at Hinglish names + flat numbers spoken in English
        try {
          this.recognition.start();
        } catch (e) {
          console.error(e);
        }
      }
    },

    /**
     * Parses Hinglish gate log utterances
     * Examples:
     * - "A 101 me Swiggy delivery boy Rajesh" -> Flat: A-101, Name: Rajesh, Type: Swiggy Delivery
     * - "B 203 me guest verma ji" -> Flat: B-203, Name: Verma Ji, Type: Guest
     * - "Plumber Sanjay A-105" -> Flat: A-105, Name: Sanjay, Type: Plumber
     */
    parseUtterance: function (text) {
      const t = text.toLowerCase().replace(/[-_]/g, ' ').trim();
      let flat = "Unknown";
      let type = "Visitor";
      let name = "Unknown";

      // 1. Regex to match flat numbers (e.g. A-101, B 203, flat 102, tower b 204)
      const flatMatch = t.match(/\b([ab])\s*[-]?\s*([12]0[1-5])\b/i);
      if (flatMatch) {
        flat = `${flatMatch[1].toUpperCase()}-${flatMatch[2]}`;
      } else {
        // Try simple numeric matching if wing is omitted (default to Wing A)
        const numMatch = t.match(/\b([12]0[1-5])\b/);
        if (numMatch) {
          flat = `A-${numMatch[1]}`;
        }
      }

      // 2. Identify visitor type/vendor category
      const vendors = [
        { keywords: ["swiggy", "zomato", "zepto", "blinkit", "instamart", "amazon", "flipkart", "dhl", "fedex", "courier", "delivery", "parcel"], label: "Delivery" },
        { keywords: ["plumber", "pipe", "leak", "tap"], label: "Plumber" },
        { keywords: ["electrician", "wire", "switch", "power", "meter"], label: "Electrician" },
        { keywords: ["maid", "cook", "helper", "cleaning", "kamwali"], label: "Domestic Helper" },
        { keywords: ["guest", "relative", "friend", "doctor", "verma", "sharma", "ji"], label: "Guest" },
        { keywords: ["milk", "milkman", "doodh", "paper", "newspaper"], label: "Utility Provider" }
      ];

      for (const v of vendors) {
        if (v.keywords.some(keyword => t.includes(keyword))) {
          // Identify specific sub-delivery names if possible
          const matchedDelivery = v.keywords.find(k => t.includes(k));
          if (v.label === "Delivery") {
            type = matchedDelivery.charAt(0).toUpperCase() + matchedDelivery.slice(1) + " Delivery";
          } else {
            type = v.label;
          }
          break;
        }
      }

      // 3. Extract Name: look for words after 'name', 'naam', 'named' or capitalizing words that aren't stop words
      const stopwords = ["flat", "me", "se", "ka", "ki", "ko", "boy", "delivery", "aa", "raha", "hai", "visitor", "here", "to", "see", "for", "in", "swiggy", "zomato", "dhl", "zepto", "blinkit"];
      const words = text.split(/\s+/);
      const possibleNames = [];

      for (let i = 0; i < words.length; i++) {
        const cleanWord = words[i].toLowerCase().replace(/[^a-zA-Z]/g, '');
        if (cleanWord.length > 2 && !stopwords.includes(cleanWord)) {
          // If word starts with wing name (A/B) followed immediately by flat number, skip it
          if (cleanWord.match(/^[ab][12]0[1-5]$/i)) continue;
          // Capitalize first letter
          possibleNames.push(words[i].charAt(0).toUpperCase() + words[i].slice(1));
        }
      }

      if (possibleNames.length > 0) {
        // Filter out helper words
        const filteredNames = possibleNames.filter(n => {
          const l = n.toLowerCase();
          return l !== 'flat' && l !== 'wing' && l !== 'block' && l !== 'plumber' && l !== 'electrician' && l !== 'maid';
        });
        if (filteredNames.length > 0) {
          name = filteredNames.slice(0, 2).join(' ');
        }
      }

      return { flat, type, name };
    }
  };

  global.SocietySpeech = SpeechHandler;

})(typeof window !== 'undefined' ? window : global);
