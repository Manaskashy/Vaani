# Vaani 🎙️
> **Polished Indian Voice to English Translation Engine**

Vaani (वाणी) is a premium multilingual communication assistant designed to bridge the gap between Indian vernacular speech/text and polished, professional English output. 

Whether you speak or type in **Hindi, Marathi, or Punjabi**, Vaani transcribes it, identifies the core intent, and uses advanced Generative AI to rewrite it into flawless English formatted specifically for your target platform (WhatsApp, Email, Slack, LinkedIn, or SMS) and preferred conversational tone.

---

## ✨ Key Features

*   **🎙️ Smart Voice Recording**: Implements high-quality voice capturing leveraging native device microphone capabilities via `expo-audio`.
*   **✍️ Multilingual Input**: Supports both direct voice transcription and typed text in **Hindi (हिन्दी)**, **Marathi (मराठी)**, and **Punjabi (ਪੰਜਾਬੀ)** with auto-language detection.
*   **🧠 Claude-Powered Polishing**: Translates and restructures conversational Hinglish or regional speech into high-grade contextual English using Anthropic's Claude 3.5 Sonnet.
*   **📱 Platform-Tailored Delivery**: Format outputs instantly for different professional & casual environments:
    *   📧 **Email & Letters**: Complete with a structured subject line, professional salutation, and sign-off.
    *   🟢 **WhatsApp**: Formatted with smooth emoji greetings and conversational styling.
    *   💬 **Slack**: Wrapped in code blocks or professional bullet points.
    *   💼 **LinkedIn**: Complete with industry hashtags and networking vocabulary.
    *   ✉️ **SMS**: Optimized for brevity under 160 characters.
*   **🎭 Conversational Tone Modulation**: Adjust your speech tone dynamically:
    *   👔 **Formal** (Structured, professional, direct)
    *   🤝 **Friendly** (Warm, approachable, encouraging)
    *   ✨ **Polite** (Respectful, considerate, softened)
    *   ⚡ **Brief** (Minimalist, concise, direct)
    *   🔥 **Assertive** (Confident, clear, firm)
*   **📜 Local Translation History**: An offline database powered by `AsyncStorage` to store and access your translations. Includes full details, copy-to-clipboard, quick social sharing, and accordion expansion.
*   **⚙️ Settings Preference Manager**: Persist your default settings (language, target platform, tone) locally so they are pre-selected every time you open the app.
*   **🔒 Built-in Security**: Local configuration files (`.env`) are securely protected to prevent cloud API keys leaks.

---

## 🛠️ Tech Stack

### Mobile Frontend
*   **Framework**: Expo SDK 55 (React Native)
*   **Routing**: File-based routing via `expo-router`
*   **Styling**: Premium custom typography (Poppins & Inter fonts) and clean dark/light components.
*   **Hardware APIs**: Native recording via `expo-audio`, copy support via `expo-clipboard`, and OS share sheets.

### Backend Server
*   **Runtime**: Node.js & Express
*   **APIs Integrated**:
    *   **Google Cloud Speech-to-Text REST API**: Converts Indian regional spoken audio into text.
    *   **Anthropic Claude 3.5 Sonnet API**: Translates, detects intent, and polishes messages.

---

## 🚀 Getting Started

To run Vaani locally on your machine, follow these steps:

### Prerequisites
*   [Node.js](https://nodejs.org/) installed (v18+ recommended)
*   [Expo Go](https://expo.dev/go) app installed on your physical iOS/Android device, or an active simulator.

---

### 1. Setup & Run the Backend
The backend server coordinates speech-to-text and AI translation services.

1.  Navigate into the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environment variables:
    *   Create a `.env` file inside the `backend` folder (or copy from `env.example`):
        ```env
        PORT=3000
        ANTHROPIC_API_KEY=your_anthropic_api_key_here
        GOOGLE_CLOUD_STT_KEY=your_google_cloud_stt_key_here
        ```
    > [!TIP]
    > **Mock Mode Support**: If you do not have API keys configured, the backend automatically runs in a **Mock Demo Mode**. It will simulate highly realistic voice transcription and custom translations, letting you test the entire mobile app workflow locally without cloud credits.

4.  Start the Express server:
    ```bash
    npm start
    ```
    *The server will spin up on `http://localhost:3000`.*

---

### 2. Setup & Run the Frontend
1.  Open a new terminal in the project's root folder.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Launch the Expo development server:
    ```bash
    npm run android    # Runs on an Android emulator or connected device
    # or
    npm run ios        # Runs on an iOS simulator or connected device
    # or
    npm start          # Generates a QR code for Expo Go app
    ```
4.  Log in using any mock account (or register a new mock profile), pick your settings, and start converting!

---

## 📂 Directory Layout

```
Vaani/
├── backend/                  # Node.js/Express Backend Server
│   ├── routes/               # API Router Handlers (Auth, Translation)
│   ├── services/             # Core Service Integrations (STT, Claude AI)
│   ├── users.json            # Mock User Database
│   ├── index.js              # Server Entrypoint
│   └── .env                  # Private Credentials (ignored in Git)
├── src/                      # Expo Mobile Application
│   ├── app/                  # File-based App Routes (Tabs: Translator, History, Settings)
│   ├── components/           # Custom Reusable UI Components
│   ├── constants/            # Styling, Colors, and Configuration Tokens
│   ├── hooks/                # Custom React hooks (useRecorder, useTranslator)
│   └── services/             # Frontend Storage, API clients, and Auth State
└── app.json                  # Expo Application Metadata Config
```

---

## 📝 License
This project is private and developed for personal productivity and seamless translation workflows.
