const express = require('express');
const router = express.Router();

const { transcribeAudio } = require('../services/speechToText');
const { translateAndPolish } = require('../services/claude');

// POST /translate
router.post('/', async (req, res, next) => {
  try {
    const { audioBase64, text, language, mode, tone } = req.body;

    console.log(`[Translate Route] New request received: language=${language}, mode=${mode}, tone=${tone}`);

    // Check if both text and audio are missing
    if (!text && !audioBase64) {
      return res.status(400).json({
        success: false,
        message: 'Request payload must contain either "text" or "audioBase64".'
      });
    }

    let transcript = '';

    // Step 1: Speech-to-Text Transcription if audio is present
    if (audioBase64) {
      console.log('[Translate Route] Audio Base64 detected. Invoking Google Cloud Speech-to-Text service...');
      transcript = await transcribeAudio(audioBase64, language);
      console.log(`[Translate Route] STT successfully resolved transcript: "${transcript}"`);
    } else {
      console.log('[Translate Route] Direct text input detected.');
      transcript = text;
    }

    // Double-check we have content to translate
    if (!transcript || transcript.trim().length === 0) {
      throw new Error('Could not capture or process any spoken input. Please try again.');
    }

    // Step 2: Invoke Anthropic Claude API to Translate & Format
    console.log('[Translate Route] Invoking Claude API to translate, format, and polish to English...');
    const translationResult = await translateAndPolish({
      text: transcript,
      language,
      mode,
      tone
    });
    
    console.log('[Translate Route] Claude API successfully responded.');

    // Step 3: Package final client response
    return res.status(200).json({
      success: true,
      transcript,
      subject: translationResult.subject || undefined,
      body: translationResult.body,
      mode,
      tone,
      language
    });

  } catch (error) {
    console.error('[Translate Route Error]:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'An error occurred during translation processing.'
    });
  }
});

module.exports = router;
