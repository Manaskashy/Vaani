import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'vaani_translation_history';

export interface HistoryItem {
  id: string;
  timestamp: number;
  originalText?: string;     // if typed
  originalTranscript?: string; // if spoken
  subject?: string;          // only for email and complaint
  body: string;              // translated text
  mode: string;
  tone: string;
  language: string;
}

/**
 * Retrieves all saved translations, sorted by timestamp descending.
 */
export async function getHistory(): Promise<HistoryItem[]> {
  try {
    const rawData = await AsyncStorage.getItem(HISTORY_KEY);
    if (!rawData) return [];
    
    const parsed: HistoryItem[] = JSON.parse(rawData);
    // Sort descending (newest first)
    return parsed.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('Failed to load translation history:', error);
    return [];
  }
}

/**
 * Saves a new translation item into AsyncStorage history.
 */
export async function saveTranslation(item: Omit<HistoryItem, 'id' | 'timestamp'>): Promise<HistoryItem | null> {
  try {
    const history = await getHistory();
    
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9) + Date.now().toString(),
      timestamp: Date.now(),
    };
    
    history.unshift(newItem); // Add to the front
    
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return newItem;
  } catch (error) {
    console.error('Failed to save translation item:', error);
    return null;
  }
}

/**
 * Deletes a single translation by ID.
 */
export async function deleteHistoryItem(id: string): Promise<boolean> {
  try {
    const history = await getHistory();
    const filtered = history.filter((item) => item.id !== id);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error(`Failed to delete history item ${id}:`, error);
    return false;
  }
}

/**
 * Deletes all items from history.
 */
export async function clearAllHistory(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
    return true;
  } catch (error) {
    console.error('Failed to clear all translation history:', error);
    return false;
  }
}
