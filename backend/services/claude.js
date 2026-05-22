const axios = require('axios');

/**
 * Translates and rewrites text using Anthropic Claude API according to specified mode and tone.
 */
async function translateAndPolish({ text, language, mode, tone }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const isMockMode = !apiKey || apiKey === 'your_anthropic_api_key_here' || apiKey.trim() === '';

  if (isMockMode) {
    console.warn('\n======================================================');
    console.warn('⚠️  [CLAUDE AI] WARNING: ANTHROPIC_API_KEY is not set or is using placeholder!');
    console.warn('⚠️  Running in MOCK DEMO MODE. Returning smart mock translation.');
    console.warn('======================================================\n');

    const lowerMode = mode.toLowerCase();
    const lowerTone = tone.toLowerCase();
    const lowerText = text.toLowerCase();

    // 1. Core Intent Identification
    let intent = 'general';
    let coreConcept = text;

    if (lowerText.includes('pyaar') || lowerText.includes('pyar') || lowerText.includes('love') || lowerText.includes('prema')) {
      intent = 'love';
      coreConcept = 'expressing love and affection';
    } else if (lowerText.includes('namaste') || lowerText.includes('hello') || lowerText.includes('kaise') || lowerText.includes('hi') || lowerText.includes('ki hal') || lowerText.includes('kem cho')) {
      intent = 'greeting';
      coreConcept = 'greeting and asking how someone is doing';
    } else if (lowerText.includes('bill') || lowerText.includes('billing') || lowerText.includes('invoice') || lowerText.includes('paise') || lowerText.includes('billing') || lowerText.includes('charge')) {
      intent = 'billing';
      coreConcept = 'billing statement discrepancy';
    } else if (lowerText.includes('complaint') || lowerText.includes('kharab') || lowerText.includes('bad') || lowerText.includes('late') || lowerText.includes('issue') || lowerText.includes('galti') || lowerText.includes('error')) {
      intent = 'complaint';
      coreConcept = 'unsatisfactory service and complaints';
    } else if (lowerText.includes('help') || lowerText.includes('madad') || lowerText.includes('query') || lowerText.includes('task') || lowerText.includes('assistance')) {
      intent = 'help';
      coreConcept = 'requesting assistance';
    }

    // 2. Draft translation bodies based on Intent and Tone
    let subject = 'Communication Update';
    let body = '';

    if (intent === 'love') {
      subject = 'A Message of Love and Appreciation';
      if (lowerTone === 'formal') {
        body = 'Dear [Name],\n\nI am writing this to formally express my deep regard, affection, and high esteem for you. Your presence is highly valued and appreciated.\n\nRegards,\n[Sender]';
      } else if (lowerTone === 'friendly') {
        body = 'Hey! Just wanted to reach out and say I love you so much! ❤️ Hope you have a wonderful day ahead!';
      } else if (lowerTone === 'polite') {
        body = 'Hello, I wanted to take a moment to sincerely express my deep affection and love for you. Wishing you the absolute best.';
      } else if (lowerTone === 'brief') {
        body = 'I love you. ❤️';
      } else { // assertive
        body = 'I want to state clearly and confidently that I love you, and I stand by my feelings.';
      }
    } else if (intent === 'greeting') {
      subject = 'Warm Greetings and Updates';
      if (lowerTone === 'formal') {
        body = 'Dear [Name],\n\nI hope this message finds you well. I am writing to convey my formal greetings and inquire about your current well-being.\n\nRegards,\n[Sender]';
      } else if (lowerTone === 'friendly') {
        body = 'Hey! How have you been? Hope you are doing great! 😊 Let\'s catch up soon!';
      } else if (lowerTone === 'polite') {
        body = 'Hello, I hope you are having a wonderful day. I wanted to kindly reach out and ask how you are doing.';
      } else if (lowerTone === 'brief') {
        body = 'Hi, hope you are doing well.';
      } else { // assertive
        body = 'Hello. I am reaching out to check on your current progress and touch base with you.';
      }
    } else if (intent === 'billing') {
      subject = 'Formal Inquiry: Recent Billing Statement Discrepancy';
      if (lowerTone === 'formal') {
        body = 'Dear Support Team,\n\nI am writing to bring to your attention a discrepancy in my recent billing statement. I request a detailed review of the invoice and subsequent adjustment.\n\nRegards,\n[Sender]';
      } else if (lowerTone === 'friendly') {
        body = 'Hey team! I noticed a small mistake on my recent bill. Could you guys double-check it for me when you get a chance? Thanks a ton!';
      } else if (lowerTone === 'polite') {
        body = 'Hello, I am sorry to trouble you, but I noticed a slight error in my latest invoice. Would you mind kindly checking it for me? Thank you.';
      } else if (lowerTone === 'brief') {
        body = 'Incorrect charge on my latest bill. Please review and correct.';
      } else { // assertive
        body = 'There is a clear error on my recent billing statement. I require this discrepancy to be investigated and resolved immediately.';
      }
    } else if (intent === 'complaint') {
      subject = 'Formal Service Complaint and Review Request';
      if (lowerTone === 'formal') {
        body = 'Dear Customer Service,\n\nI am writing to formally express my dissatisfaction with the recent service quality. I request an official investigation and resolution of this matter.\n\nSincerely,\n[Sender]';
      } else if (lowerTone === 'friendly') {
        body = 'Hey guys, the recent service was unfortunately not up to the usual standard. I know you\'ll fix this, let me know what we can do!';
      } else if (lowerTone === 'polite') {
        body = 'Hello, I am writing to kindly raise an issue regarding the service quality I received recently. I would appreciate it if you could look into it.';
      } else if (lowerTone === 'brief') {
        body = 'Service quality is poor. Requesting immediate corrective action.';
      } else { // assertive
        body = 'The recent service is unacceptable and falls far short of agreed standards. I expect this issue to be addressed and resolved today.';
      }
    } else if (intent === 'help') {
      subject = 'Request for Assistance and Support';
      if (lowerTone === 'formal') {
        body = 'Dear [Name],\n\nI am writing to formally request your assistance regarding the pending tasks. Your guidance in this matter would be highly appreciated.\n\nRegards,\n[Sender]';
      } else if (lowerTone === 'friendly') {
        body = 'Hey! Could you give me a hand with this task whenever you get a free minute? Really appreciate your help! 🙌';
      } else if (lowerTone === 'polite') {
        body = 'Hello, I would be extremely grateful if you could kindly assist me with this matter when your schedule allows. Thank you very much.';
      } else if (lowerTone === 'brief') {
        body = 'Need help with this task. Let me know when you are free.';
      } else { // assertive
        body = 'I need your immediate support and assistance to complete this task. Please update me on your availability.';
      }
    } else {
      // General fall-back: translate Hinglish/text to English as best as possible in mock mode
      subject = 'Translation Update';
      let englishTranslation = text;
      
      // Basic manual translator for standard Hinglish test phrases
      if (lowerText === 'mai tumse pyaar krta hu' || lowerText === 'mai tumse pyaar karta hu') {
        englishTranslation = 'I love you';
      } else if (lowerText === 'aap kaise ho' || lowerText === 'tum kaise ho') {
        englishTranslation = 'How are you?';
      } else if (lowerText === 'mera kaam kab hoga') {
        englishTranslation = 'When will my work be completed?';
      }
      
      if (lowerTone === 'formal') {
        body = `Dear [Name],\n\nI am writing to convey the following: "${englishTranslation}". I look forward to your response.\n\nRegards,\n[Sender]`;
      } else if (lowerTone === 'friendly') {
        body = `Hey! Just wanted to share this with you: "${englishTranslation}". Hope you're doing great!`;
      } else if (lowerTone === 'polite') {
        body = `Hello, I would kindly like to tell you: "${englishTranslation}". Thank you for your time.`;
      } else if (lowerTone === 'brief') {
        body = `"${englishTranslation}"`;
      } else { // assertive
        body = `I want to inform you clearly of this: "${englishTranslation}".`;
      }
    }

    // 3. Format body depending on platform mode
    if (lowerMode === 'email' || lowerMode === 'complaint_letter') {
      return { subject, body };
    } else if (lowerMode === 'whatsapp') {
      const waEmoji = lowerTone === 'friendly' ? '🟢 ' : lowerTone === 'polite' ? '✨ ' : '';
      return { body: `${waEmoji}${body}` };
    } else if (lowerMode === 'slack') {
      return { body: `\`[Slack Update]\` ${body}` };
    } else if (lowerMode === 'linkedin') {
      const hashtags = intent === 'love' ? ' #Appreciation #Gratitude' : intent === 'billing' ? ' #Finance #Support' : ' #Innovation #Communication';
      return { body: `${body}\n\n${hashtags}` };
    } else { // sms
      return { body: body.substring(0, 160) };
    }
  }

  try {
    const endpoint = 'https://api.anthropic.com/v1/messages';

    // Construct prompt based on user specifications
    const prompt = `You are an expert multilingual communication assistant specializing in Indian languages.

The user has spoken or typed a message in ${language}.

Original message:
"${text}"

Output type: ${mode}
Tone: ${tone}

Your task:
1. Fully understand the intent, context, and emotion behind the message
2. Translate and rewrite it into grammatically correct, natural English
3. Match the output format and tone exactly as specified
4. Do NOT add information that wasn't implied in the original message
5. Do NOT lose any detail from the original message

Output format rules:
- email → {"subject": "...", "body": "Dear [Name],\\n\\n...\\n\\nRegards,\\n[Sender]"}
- complaint_letter → {"subject": "...", "body": "To Whom It May Concern,\\n\\n...\\n\\nSincerely,\\n[Name]"}
- whatsapp → {"body": "..."}
- slack → {"body": "..."}
- sms → {"body": "..."} (under 160 characters if possible)
- linkedin → {"body": "..."}

Tone guidelines:
- formal → structured sentences, professional vocabulary, no contractions
- friendly → warm, approachable, still correct grammar
- polite → respectful, softened language, considerate phrasing
- brief → minimal words, direct, no filler
- assertive → confident, clear, firm but not rude

Return ONLY valid JSON. No markdown. No explanation. No extra text.`;

    const payload = {
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    };

    console.log('[Claude Service] Dispatching messages request to Anthropic API...');
    const response = await axios.post(endpoint, payload, {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      }
    });

    const responseContent = response.data?.content?.[0]?.text;
    if (!responseContent) {
      throw new Error('Claude AI returned an empty response.');
    }

    console.log('[Claude Service] Raw response received. Parsing JSON block...');
    
    // Clean raw text to ensure it only has JSON (sometimes models output markdown backticks even if asked not to)
    let jsonString = responseContent.trim();
    if (jsonString.startsWith('```json')) {
      jsonString = jsonString.slice(7);
    } else if (jsonString.startsWith('```')) {
      jsonString = jsonString.slice(3);
    }
    if (jsonString.endsWith('```')) {
      jsonString = jsonString.slice(0, -3);
    }
    jsonString = jsonString.trim();

    const parsedResult = JSON.parse(jsonString);
    if (!parsedResult.body) {
      throw new Error('Claude response JSON missing "body" field.');
    }

    return parsedResult;

  } catch (error) {
    console.error('[Claude Service Error]:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error?.message || 
      error.message || 
      'Failed to translate and polish text using Claude AI.'
    );
  }
}

module.exports = {
  translateAndPolish
};
