const axios = require('axios');

/**
 * Transcribes base64 audio utilizing Google Cloud Speech-to-Text REST API.
 * Maps languages and handles auto-detection.
 */
async function transcribeAudio(audioBase64, languageCode) {
  const apiKey = process.env.GOOGLE_CLOUD_STT_KEY;
  const isMockMode = !apiKey || apiKey === 'your_google_cloud_stt_key_here' || apiKey.trim() === '';

  if (isMockMode) {
    console.warn('\n======================================================');
    console.warn('⚠️  [GOOGLE STT] WARNING: GOOGLE_CLOUD_STT_KEY is not set or is using placeholder!');
    console.warn('⚠️  Running in MOCK DEMO MODE. Returning localized template transcription.');
    console.warn('======================================================\n');

    // Return mock transcriptions based on selected language
    switch (languageCode) {
      case 'mr-IN':
        return 'नमस्कार, मला तुमच्या नवीन उत्पादनाबद्दल खूप आवड निर्माण झाली आहे. काय मला अधिक माहिती मिळू शकेल? धन्यवाद.';
      case 'pa-IN':
        return 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਮੈਂ ਤੁਹਾਡੀ ਸੇਵਾ ਤੋਂ ਬਹੁਤ ਖੁਸ਼ ਹਾਂ ਪਰ ਮੇਰੇ ਬਿੱਲ ਵਿੱਚ ਕੁਝ ਗਲਤੀ ਲੱਗ ਰਹੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇਸਨੂੰ ਚੈੱਕ ਕਰੋ।';
      case 'auto':
        return 'नमस्ते, मैं दिल्ली से बोल रहा हूँ। क्या आप मुझे बता सकते हैं कि मेरा ऑर्डर कब तक डिलीवर होगा?';
      case 'hi-IN':
      default:
        return 'नमस्ते, मैं आपकी सेवा से बहुत खुश हूँ। क्या आप मुझे बता सकते हैं कि नया अपडेट कब तक आएगा? बहुत-बहुत धन्यवाद।';
    }
  }

  try {
    let activeLang = 'hi-IN'; // Default
    let alternativeLangs = ['hi-IN', 'mr-IN', 'pa-IN'];

    if (languageCode && languageCode !== 'auto') {
      activeLang = languageCode;
      // Filter out active lang from alternatives to avoid duplicate config warnings
      alternativeLangs = alternativeLangs.filter(l => l !== languageCode);
    }

    const endpoint = `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`;

    const payload = {
      config: {
        encoding: 'ENCODING_UNSPECIFIED', // Let Google auto-detect codec (M4A/AAC, WebM, MP3)
        sampleRateHertz: 44100,
        languageCode: activeLang,
        alternativeLanguageCodes: languageCode === 'auto' ? alternativeLangs : undefined,
        enableAutomaticPunctuation: true
      },
      audio: {
        content: audioBase64
      }
    };

    console.log(`[Google STT] Dispatching REST request to Google Cloud. Primary language: ${activeLang}`);
    const response = await axios.post(endpoint, payload, {
      headers: { 'Content-Type': 'application/json' }
    });

    const results = response.data?.results;
    if (!results || results.length === 0) {
      console.warn('[Google STT] API responded successfully, but returned an empty transcription result.');
      throw new Error('Google Speech was unable to recognize the voice input. Please speak closer to the mic or try again.');
    }

    // Extract transcript
    const transcript = results
      .map(result => result.alternatives[0]?.transcript || '')
      .join(' ')
      .trim();

    return transcript;

  } catch (error) {
    console.error('[Google STT Service Error]:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error?.message || 
      error.message || 
      'Failed to transcribe voice input using Google Cloud STT.'
    );
  }
}

module.exports = {
  transcribeAudio
};
