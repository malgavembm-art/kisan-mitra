(() => {
  'use strict';

  const STORAGE_KEY_API = 'kisan_mitra_gemini_key';
  const STORAGE_KEY_DIARY = 'kisan_mitra_diary';

  let compressedImageBase64 = null;
  let lastDiagnosisText = '';
  let autoSpeakNextAnswer = false;

  // --- Offline Remedies Database ---
  const OFFLINE_REMEDIES = {
    'गन्ना': `🌿 गन्ना (Sugarcane) - प्रमुख रोग व उपचार:
1. लाल सड़न (Red Rot): पत्तियाँ पीली पड़कर सूखती हैं, तने को चीरने पर लाल रंग व सिरके जैसी गंध आती है।
   • स्प्रे (छिड़काव): कार्बेन्डाजिम 50% WP @ 2 ग्राम/लीटर पानी (या 30 ग्राम प्रति 15 लीटर टंकी)।
   • ड्रिप सिंचाई (प्रति एकड़): ट्राईकोडर्मा विरिडी 2 किग्रा या कार्बेन्डाजिम 500 ग्राम प्रति एकड़।
2. चोटी बेधक (Top Borer): गोफ सूख जाती है।
   • स्प्रे: क्लोरेंट्रानिलिप्रोल 18.5% SC @ 0.4 ml/लीटर।
   • ड्रिप: क्लोरेंट्रानिलिप्रोल 150 ml प्रति एकड़।`,
    'गेहूँ': `🌾 गेहूँ (Wheat) - प्रमुख रोग व उपचार:
1. पीला रतुआ (Yellow Rust): पत्तियों पर पीले रंग की धारियाँ।
   • स्प्रे: प्रोपिकोनाजोल 25% EC @ 1 ml/लीटर पानी (15 ml प्रति 15L टंकी)।
   • ड्रिप/सिंचाई: संतुलित पोटाश (MOP) 25 किग्रा प्रति एकड़।
2. माहू (Aphid): बालियों का रस चूसता है।
   • स्प्रे: इमिडाक्लोप्रिड 17.8% SL @ 0.5 ml/लीटर।`,
    'धान': `🌱 धान (Paddy) - प्रमुख रोग व उपचार:
1. झुलसा रोग (Blast): पत्तियों पर नाव के आकार के धब्बे।
   • स्प्रे: ट्राइसाइक्लाजोल 75% WP @ 0.6 ग्राम/लीटर पानी।
   • ड्रिप/खेत: यूरिया की अधिक मात्रा न दें, पोटाश का प्रयोग करें।
2. तना छेदक (Stem Borer):
   • स्प्रे: कार्टाप हाइड्रोक्लोराइड 50% SP @ 2 ग्राम/लीटर।`,
    'कपास': `☁️ कपास (Cotton) - प्रमुख रोग व उपचार:
1. सफेद मक्खी व हरा तेला: पत्तियाँ मुड़ती हैं।
   • स्प्रे: फ्लोनिकामिड 50% WG @ 0.3 ग्राम/लीटर या नीम तेल 3 ml/लीटर।
   • ड्रिप: 19:19:19 NPK @ 5 किग्रा प्रति एकड़।
2. गुलाबी सुंडी:
   • स्प्रे: प्रोफेनोफॉस 50% EC @ 2 ml/लीटर।`,
    'सोयाबीन': `🫘 सोयाबीन (Soybean) - प्रमुख रोग व उपचार:
1. पीला मोजेक (Yellow Mosaic): पत्तियाँ पीली पड़ती हैं।
   • स्प्रे: थायोमेथोक्साम 25% WG @ 0.25 ग्राम/लीटर (सफेद मक्खी नियंत्रण हेतु)।
2. चक्र भृंग / इल्ली:
   • स्प्रे: इमामेक्टिन बेंजोएट 5% SG @ 0.4 ग्राम/लीटर।`,
    'टमाटर': `🍅 टमाटर (Tomato) - प्रमुख रोग व उपचार:
1. अगेती/पछेती झुलसा (Blight): पत्तियों व फलों पर काले धब्बे।
   • स्प्रे: मैंकोजेब 75% WP @ 2.5 ग्राम/लीटर या एजोक्सिस्ट्रोबिन 1 ml/लीटर।
   • ड्रिप: कॉपर ऑक्सीक्लोराइड 500 ग्राम + ह्यूमिक एसिड 500 ग्राम प्रति एकड़।
2. फल छेदक:
   • स्प्रे: स्पिनोसैड 45% SC @ 0.3 ml/लीटर।`,
    'प्याज': `🧅 प्याज (Onion) - प्रमुख रोग व उपचार:
1. बैंगनी धब्बा (Purple Blotch): पत्तियों पर बैंगनी धब्बे।
   • स्प्रे: टेबुकोनाजोल + ट्राइफ्लोक्सीस्ट्रोबिन @ 0.7 ग्राम/लीटर।
   • ड्रिप: सल्फर WDG 80% @ 2 किग्रा प्रति एकड़।
2. थ्रिप्स (Thrips):
   • स्प्रे: फिप्रोनिल 5% SC @ 2 ml/लीटर।`,
    'अन्य': `🌱 सामान्य फसल सुरक्षा उपाय:
• फफूंद जनित रोगों के लिए: कार्बेन्डाजिम + मैंकोजेब @ 2 ग्राम/लीटर स्प्रे करें।
• रस चूसक कीटों के लिए: नीम तेल 1500 PPM @ 3 ml/लीटर का छिड़काव करें।
• जड़ सड़न के लिए ड्रिप से: ट्राईकोडर्मा 2 किग्रा/एकड़ चलाएं।`
  };

  // --- Crop Calendar Data ---
  const CROP_CALENDAR = {
    'गन्ना': [
      { stage: '1. बुवाई (0-30 दिन)', care: 'स्वस्थ 2-3 आँख वाले टुकड़ों को कार्बेन्डाजिम (1 ग्राम/लीटर) से उपचारित कर बोएं। हल्की सिंचाई करें।' },
      { stage: '2. बढ़वार व कल्ले फूटना (30-120 दिन)', care: 'मिट्टी चढ़ाएं, खरपतवार नियंत्रण करें। यूरिया व 19:19:19 ड्रिप से दें। चोटी बेधक की निगरानी रखें।' },
      { stage: '3. गन्ना बनना / ग्रैंड ग्रोथ (120-240 दिन)', care: 'नियमित सिंचाई (7-10 दिन में), पोटाश व सूक्ष्म पोषक तत्व दें। बंधाई (Propping) करें।' },
      { stage: '4. पकाव व कटाई (240-360 दिन)', care: 'कटाई से 20 दिन पहले सिंचाई बंद करें ताकि शर्करा (Brix) बढ़े। जमीन की सतह से कटाई करें।' }
    ],
    'गेहूँ': [
      { stage: '1. बुवाई (0-20 दिन)', care: 'बीज उपचार (थायरम/कार्बोक्सिन 2 ग्राम/किग्रा) कर समय पर बुवाई करें।' },
      { stage: '2. बढ़वार / CRI अवस्था (21-45 दिन)', care: '21 दिन पर पहली सिंचाई (ताज मूल अवस्था) अवश्य करें और यूरिया की टॉप ड्रेसिंग दें।' },
      { stage: '3. बाली निकलना व दूधिया अवस्था (60-95 दिन)', care: 'पीला रतुआ व माहू की जांच करें। नमी बनाए रखें।' },
      { stage: '4. पकाव व कटाई (110-130 दिन)', care: 'दाने सख्त होने पर कटाई करें।' }
    ],
    'धान': [
      { stage: '1. नर्सरी व रोपाई (0-25 दिन)', care: '21-25 दिन की पौध की रोपाई करें। जड़ों को कार्बेन्डाजिम से उपचारित करें।' },
      { stage: '2. कल्ले फूटना (25-55 दिन)', care: 'खेत में 2-3 सेमी पानी रखें। जिंक सल्फेट व यूरिया का प्रयोग करें।' },
      { stage: '3. बाली निकलना व फूल आना (60-90 दिन)', care: 'झुलसा रोग व तना छेदक से बचाव करें। पानी की कमी न होने दें।' },
      { stage: '4. कटाई (110-135 दिन)', care: '80% बालियाँ सुनहरी होने पर पानी निकाल दें और कटाई करें।' }
    ],
    'कपास': [
      { stage: '1. बुवाई (0-25 दिन)', care: 'अंकुरण के बाद विरलीकरण (Thinning) करें।' },
      { stage: '2. बढ़वार (25-60 दिन)', care: 'सफेद मक्खी व हरा तेला से बचाव के लिए नीम तेल स्प्रे करें।' },
      { stage: '3. फूल व टिंडे बनना (60-120 दिन)', care: 'गुलाबी सुंडी के लिए फेरोमोन ट्रैप लगाएं। ड्रिप से पोटाश दें।' },
      { stage: '4. चुनाई (120-160 दिन)', care: 'सूखे व खिले हुए टिंडों की साफ चुनाई करें।' }
    ],
    'सोयाबीन': [
      { stage: '1. बुवाई (0-15 दिन)', care: 'राइजोबियम कल्चर से बीज उपचार कर बुवाई करें।' },
      { stage: '2. बढ़वार (15-40 दिन)', care: 'खरपतवार नियंत्रण करें। पीला मोजेक दिखे तो पौधा उखाड़ें।' },
      { stage: '3. फूल व फली बनना (40-75 दिन)', care: 'इल्ली नियंत्रण के लिए समय पर स्प्रे करें।' },
      { stage: '4. कटाई (90-105 दिन)', care: 'पत्तियाँ पीली होकर झड़ने पर कटाई करें।' }
    ],
    'टमाटर': [
      { stage: '1. रोपाई (0-20 दिन)', care: 'मेड़ों पर रोपाई करें और हल्की सिंचाई दें।' },
      { stage: '2. बढ़वार व सहारा देना (20-45 दिन)', care: 'बांस/तार से सहारा (Staking) दें। ड्रिप से 19:19:19 चलाएं।' },
      { stage: '3. फूल व फल बनना (45-80 दिन)', care: 'कैल्शियम व बोरॉन का स्प्रे करें ताकि फल न फटें।' },
      { stage: '4. तुड़ाई (70-120 दिन)', care: 'पके लाल टमाटरों की नियमित तुड़ाई करें।' }
    ],
    'प्याज': [
      { stage: '1. रोपाई (0-20 दिन)', care: 'स्वस्थ पौध की रोपाई करें।' },
      { stage: '2. बढ़वार (20-55 दिन)', care: 'थ्रिप्स नियंत्रण व नाइट्रोजन प्रबंधन करें।' },
      { stage: '3. कंद बनना (55-95 दिन)', care: 'पोटाश व सल्फर दें। बैंगनी धब्बा रोग से बचाएं।' },
      { stage: '4. खुदाई (100-120 दिन)', care: 'गर्दन झुकने पर सिंचाई बंद करें और खुदाई करें।' }
    ]
  };

  // --- DOM Helpers ---
  const $ = (id) => document.getElementById(id);

  // --- Tab Navigation ---
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      $(btn.dataset.tab).classList.add('active');
    });
  });

  // --- Settings Modal ---
  const settingsModal = $('settings-modal');
  $('btn-settings').addEventListener('click', () => {
    $('gemini-api-key').value = localStorage.getItem(STORAGE_KEY_API) || '';
    settingsModal.classList.remove('hidden');
  });
  $('btn-close-settings').addEventListener('click', () => settingsModal.classList.add('hidden'));
  $('btn-save-settings').addEventListener('click', () => {
    const key = $('gemini-api-key').value.trim();
    localStorage.setItem(STORAGE_KEY_API, key);
    settingsModal.classList.add('hidden');
    alert('API Key सुरक्षित कर ली गई है!');
  });

  // --- Photo Upload & Compression (max 800px) ---
  const photoInput = $('photo-input');
  $('btn-camera').addEventListener('click', () => photoInput.click());
  $('btn-clear-photo').addEventListener('click', () => {
    compressedImageBase64 = null;
    photoInput.value = '';
    $('photo-preview-wrap').classList.add('hidden');
    $('btn-clear-photo').classList.add('hidden');
  });

  photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        compressedImageBase64 = dataUrl.split(',')[1];
        $('photo-preview').src = dataUrl;
        $('photo-preview-wrap').classList.remove('hidden');
        $('btn-clear-photo').classList.remove('hidden');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  // --- Voice Input & TTS Bridge ---
  window.onAndroidVoiceResult = (text) => {
    if (text) {
      const input = $('symptom-input');
      input.value = input.value ? `${input.value} ${text}` : text;
      autoSpeakNextAnswer = true;
      runGeminiDiagnosis();
    }
  };

  $('btn-voice').addEventListener('click', () => {
    if (window.AndroidVoice && typeof window.AndroidVoice.startVoiceInput === 'function') {
      window.AndroidVoice.startVoiceInput();
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = 'hi-IN';
      rec.onresult = (ev) => {
        const transcript = ev.results[0][0].transcript;
        window.onAndroidVoiceResult(transcript);
      };
      rec.start();
    } else {
      alert('वॉइस इनपुट इस डिवाइस पर उपलब्ध नहीं है। कृपया लिखकर दर्ज करें।');
    }
  });

  function cleanMarkdown(text) {
    if (!text) return '';
    return String(text)
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/_([^_]+)_/g, '$1')
      .replace(/^\s*[-*•]\s+/gm, '• ')
      .replace(/[*#`_]+/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function speakText(text) {
    const cleanText = cleanMarkdown(text);
    if (!cleanText) return;
    if (window.AndroidVoice && typeof window.AndroidVoice.speak === 'function') {
      window.AndroidVoice.speak(cleanText);
      $('btn-stop-speak').classList.remove('hidden');
      return;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = 'hi-IN';
      utter.onend = () => $('btn-stop-speak').classList.add('hidden');
      window.speechSynthesis.speak(utter);
      $('btn-stop-speak').classList.remove('hidden');
    }
  }

  function stopSpeaking() {
    if (window.AndroidVoice && typeof window.AndroidVoice.stopSpeaking === 'function') {
      window.AndroidVoice.stopSpeaking();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    $('btn-stop-speak').classList.add('hidden');
  }

  $('btn-speak').addEventListener('click', () => speakText(lastDiagnosisText));
  $('btn-stop-speak').addEventListener('click', stopSpeaking);

  // --- Gemini API with Dynamic ListModels + Fallback + 45s Timeout ---
  async function getCandidateGeminiModels(apiKey) {
    const fallbackModels = [
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-3-flash-preview'
    ];
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, {
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) return fallbackModels;
      const data = await res.json();
      const discovered = (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => m.name.replace(/^models\//, ''));
      const ordered = [];
      for (const pref of fallbackModels) {
        if (discovered.includes(pref) && !ordered.includes(pref)) ordered.push(pref);
      }
      for (const m of discovered) {
        if (!ordered.includes(m)) ordered.push(m);
      }
      for (const pref of fallbackModels) {
        if (!ordered.includes(pref)) ordered.push(pref);
      }
      return ordered.length ? ordered : fallbackModels;
    } catch {
      return fallbackModels;
    }
  }

  async function runGeminiDiagnosis() {
    const apiKey = (localStorage.getItem(STORAGE_KEY_API) || '').trim();
    const crop = $('crop-select').value;
    const symptoms = $('symptom-input').value.trim();

    if (!apiKey) {
      alert('कृपया पहले सेटिंग्स (⚙️) में जाकर अपनी Gemini API Key दर्ज करें, या "ऑफलाइन उपाय" बटन का उपयोग करें।');
      return;
    }
    if (!symptoms && !compressedImageBase64) {
      alert('कृपया फसल की फोटो अपलोड करें या लक्षण लिखें।');
      return;
    }

    $('doctor-result-card').classList.remove('hidden');
    $('doctor-loading').classList.remove('hidden');
    $('doctor-result').textContent = '';

    const promptText = `आप एक अनुभवी भारतीय कृषि वैज्ञानिक और फसल डॉक्टर हैं।
फसल: ${crop}
किसान द्वारा बताए गए लक्षण: ${symptoms || 'फोटो देखें'}

कृपया सरल, स्पष्ट हिंदी में निम्नलिखित बिंदुओं में उत्तर दें:
1. संभावित रोग या कीट की पहचान
2. स्प्रे (छिड़काव) द्वारा उपचार: दवा का नाम और 15 लीटर व 200 लीटर टंकी के लिए सटीक मात्रा
3. ड्रिप सिंचाई (प्रति एकड़) द्वारा उपचार: खाद/दवा का नाम और प्रति एकड़ मात्रा
4. सावधानियाँ और बचाव के उपाय
किसी भी उत्तर में स्टार (*), हैश (#) या मार्कडाउन का उपयोग न करें, केवल साफ हिंदी में लिखें।`;

    const parts = [{ text: promptText }];
    if (compressedImageBase64) {
      parts.push({
        inline_data: {
          mime_type: 'image/jpeg',
          data: compressedImageBase64
        }
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    try {
      const models = await getCandidateGeminiModels(apiKey);
      let text = null;
      let lastError = null;

      for (const model of models) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts }] }),
          signal: controller.signal
        });

        if (!response.ok) {
          const errText = await response.text();
          lastError = new Error(`API त्रुटि (${response.status}): ${errText.slice(0, 150)}`);
          if (response.status === 404 || response.status === 400 || response.status === 429 || response.status >= 500) {
            continue;
          }
          throw lastError;
        }

        const data = await response.json();
        const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidateText) {
          text = candidateText;
          break;
        }
        lastError = new Error('AI से कोई उत्तर प्राप्त नहीं हुआ।');
      }

      clearTimeout(timeoutId);
      if (!text) throw (lastError || new Error('AI से कोई उत्तर प्राप्त नहीं हुआ।'));

      const cleanedText = cleanMarkdown(text);
      lastDiagnosisText = cleanedText;
      $('doctor-result').textContent = cleanedText;
      if (autoSpeakNextAnswer) {
        autoSpeakNextAnswer = false;
        speakText(cleanedText);
      }
    } catch (err) {
      const msg = err.name === 'AbortError'
        ? 'समय समाप्त (45 सेकंड)। कृपया इंटरनेट जांचें या ऑफलाइन उपाय देखें।'
        : `त्रुटि: ${err.message}`;
      $('doctor-result').textContent = msg;
      lastDiagnosisText = msg;
      if (autoSpeakNextAnswer) {
        autoSpeakNextAnswer = false;
        speakText(msg);
      }
    } finally {
      clearTimeout(timeoutId);
      $('doctor-loading').classList.add('hidden');
    }
  }

  $('btn-diagnose').addEventListener('click', runGeminiDiagnosis);

  $('btn-offline-remedy').addEventListener('click', () => {
    const crop = $('crop-select').value;
    const text = OFFLINE_REMEDIES[crop] || OFFLINE_REMEDIES['अन्य'];
    lastDiagnosisText = text;
    $('doctor-result-card').classList.remove('hidden');
    $('doctor-loading').classList.add('hidden');
    $('doctor-result').textContent = text;
    if (autoSpeakNextAnswer) {
      autoSpeakNextAnswer = false;
      speakText(text);
    }
  });

  // --- Weather Tab (wttr.in) ---
  async function loadWeather() {
    const city = $('weather-city').value.trim();
    const query = city ? encodeURIComponent(city) : '';
    const url = `https://wttr.in/${query}?format=j1`;

    $('weather-loading').classList.remove('hidden');
    $('weather-content').innerHTML = '';

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('मौसम डेटा प्राप्त नहीं हो सका');
      const data = await res.json();
      const cur = data.current_condition[0];
      const area = data.nearest_area?.[0]?.areaName?.[0]?.value || city || 'आपका क्षेत्र';
      const tempC = Number(cur.temp_C);
      const humidity = Number(cur.humidity);
      const windKmph = Number(cur.windspeedKmph);
      const precipMM = Number(cur.precipMM);
      const desc = cur.weatherDesc?.[0]?.value || '';

      let advice = '✅ आज का मौसम स्प्रे (छिड़काव) के लिए अनुकूल है।';
      if (precipMM > 1 || desc.toLowerCase().includes('rain')) {
        advice = '🌧️ बारिश की संभावना है — आज दवा का छिड़काव न करें, खाद/दवा बह सकती है।';
      } else if (windKmph > 18) {
        advice = '💨 तेज हवा चल रही है — स्प्रे करने से बचें, दवा उड़कर बर्बाद होगी।';
      } else if (tempC > 38) {
        advice = '☀️ तेज गर्मी है — छिड़काव केवल सुबह जल्दी या शाम को करें।';
      }

      const weatherSummary = `${area} का मौसम: ${desc}। तापमान ${tempC} डिग्री सेल्सियस, नमी ${humidity} प्रतिशत, हवा ${windKmph} किलोमीटर प्रति घंटा, वर्षा ${precipMM} मिलीमीटर। खेती सलाह: ${advice}`;

      $('weather-content').innerHTML = `
        <div class="weather-box">
          <div>📍 <strong>${area}</strong> (${desc})</div>
          <div class="weather-temp">${tempC}°C</div>
          <div>💧 नमी: ${humidity}% | 💨 हवा: ${windKmph} km/h | 🌧️ वर्षा: ${precipMM} mm</div>
          <div class="weather-advice"><strong>खेती सलाह:</strong> ${advice}</div>
          <div class="weather-speak-actions" style="margin-top: 10px; display: flex; gap: 8px;">
            <button type="button" id="btn-weather-speak" class="btn btn-small">🔊 सुनें</button>
            <button type="button" id="btn-weather-stop" class="btn btn-small">⏹️ रोकें</button>
          </div>
        </div>
      `;
      $('btn-weather-speak').addEventListener('click', () => speakText(weatherSummary));
      $('btn-weather-stop').addEventListener('click', stopSpeaking);
    } catch (err) {
      $('weather-content').innerHTML = `<p class="hint">⚠️ मौसम लोड करने में समस्या: ${err.message}</p>`;
    } finally {
      $('weather-loading').classList.add('hidden');
    }
  }

  $('btn-weather-refresh').addEventListener('click', loadWeather);

  // --- Calculator Tab ---
  document.querySelectorAll('.calc-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.calc-mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const isSpray = btn.dataset.mode === 'spray';
      $('calc-spray-panel').classList.toggle('hidden', !isSpray);
      $('calc-drip-panel').classList.toggle('hidden', isSpray);
    });
  });

  $('btn-calc-spray').addEventListener('click', () => {
    const tankSize = Number($('spray-tank').value);
    const dosePerLiter = Number($('spray-dose').value) || 0;
    const tanksCount = Number($('spray-tanks-count').value) || 1;
    const perTank = (tankSize * dosePerLiter).toFixed(1);
    const total = (tankSize * dosePerLiter * tanksCount).toFixed(1);
    $('spray-result').innerHTML = `
      <strong>परिणाम:</strong><br/>
      • 1 टंकी (${tankSize}L) में दवा: <strong>${perTank} ml / ग्राम</strong><br/>
      • कुल ${tanksCount} टंकियों के लिए: <strong>${total} ml / ग्राम</strong>
    `;
  });

  $('btn-calc-drip').addEventListener('click', () => {
    const acres = Number($('drip-acres').value);
    const dosePerAcre = Number($('drip-dose').value) || 0;
    const waterLiters = Number($('drip-water').value) || 200;
    const totalDose = (acres * dosePerAcre).toFixed(2);
    const perLiterMix = ((acres * dosePerAcre * 1000) / waterLiters).toFixed(1);
    $('drip-result').innerHTML = `
      <strong>परिणाम (${acres} एकड़ के लिए):</strong><br/>
      • कुल खाद/दवा: <strong>${totalDose} किग्रा / लीटर</strong><br/>
      • ${waterLiters} लीटर टैंक में घोल: प्रति लीटर पानी में <strong>${perLiterMix} ग्राम/ml</strong>
    `;
  });

  // --- Crop Calendar Tab ---
  function renderCalendar() {
    const crop = $('calendar-crop').value;
    const stages = CROP_CALENDAR[crop] || [];
    $('calendar-stages').innerHTML = stages
      .map((s) => `<div class="stage-card"><h4>${s.stage}</h4><p>${s.care}</p></div>`)
      .join('');
  }
  $('calendar-crop').addEventListener('change', renderCalendar);
  renderCalendar();

  // --- Farming Diary Tab ---
  function getDiary() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_DIARY) || '[]');
    } catch {
      return [];
    }
  }

  function saveDiary(items) {
    localStorage.setItem(STORAGE_KEY_DIARY, JSON.stringify(items));
  }

  function renderDiary() {
    const items = getDiary();
    let income = 0;
    let expense = 0;
    items.forEach((it) => {
      if (it.type === 'income') income += Number(it.amount);
      else expense += Number(it.amount);
    });
    const profit = income - expense;
    $('total-income').textContent = `₹${income}`;
    $('total-expense').textContent = `₹${expense}`;
    $('total-profit').textContent = `₹${profit}`;

    $('diary-list').innerHTML = items
      .map(
        (it, idx) => `
      <li class="diary-item ${it.type}">
        <div>
          <strong>${it.desc}</strong><br/>
          <small>${it.date}</small>
        </div>
        <div>
          <strong>${it.type === 'income' ? '+' : '-'}₹${it.amount}</strong>
          <button class="diary-delete" data-idx="${idx}" title="हटाएं">🗑️</button>
        </div>
      </li>`
      )
      .join('');

    document.querySelectorAll('.diary-delete').forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = getDiary();
        list.splice(Number(btn.dataset.idx), 1);
        saveDiary(list);
        renderDiary();
      });
    });
  }

  $('diary-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = $('diary-type').value;
    const amount = Number($('diary-amount').value);
    const desc = $('diary-desc').value.trim();
    if (!amount || !desc) return;
    const list = getDiary();
    list.unshift({
      type,
      amount,
      desc,
      date: new Date().toLocaleDateString('hi-IN')
    });
    saveDiary(list);
    $('diary-amount').value = '';
    $('diary-desc').value = '';
    renderDiary();
  });

  renderDiary();
})();
