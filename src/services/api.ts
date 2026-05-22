import Constants from 'expo-constants';
import axios from 'axios';

/**
 * Dynamically resolves the backend base URL.
 * Prefers `EXPO_PUBLIC_BACKEND_URL` from the environment.
 * If not present, falls back to the Metro bundler debugger host IP address
 * to allow physical testing devices on the same local network to connect.
 */
const getBackendUrl = (): string => {
  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_URL;
  }

  // manifest2 exists in modern Expo SDKs, or expoConfig
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:3000`;
  }

  // Fallback for production or production builds where Metro is not active
  return 'http://localhost:3000';
};

export const backendUrl = getBackendUrl();
console.log('[Vaani API] Backend URL resolved to:', backendUrl);

const api = axios.create({
  baseURL: backendUrl,
  timeout: 60000, // STT + Claude API processing can take up to 30-45 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
