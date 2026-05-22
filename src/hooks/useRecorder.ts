import { useState, useEffect } from 'react';
import { 
  useAudioRecorder, 
  useAudioRecorderState,
  RecordingPresets, 
  getRecordingPermissionsAsync, 
  requestRecordingPermissionsAsync, 
  setAudioModeAsync 
} from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

export interface UseRecorderResult {
  isRecording: boolean;
  recordingDuration: number; // in seconds
  permissionStatus: 'granted' | 'denied' | 'undetermined';
  audioBase64: string | null;
  audioUri: string | null;
  error: string | null;
  requestMicPermission: () => Promise<boolean>;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<{ uri: string | null; base64: string | null } | null>;
  resetRecorder: () => void;
}

export function useRecorder(): UseRecorderResult {
  // Initialize the native audio recorder using expo-audio hook
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  
  // Subscribe to the recorder's native events to get reactive state updates
  const recorderState = useAudioRecorderState(recorder);
  
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'undetermined'>('undetermined');
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check microphone permissions on mount
  useEffect(() => {
    async function checkPermission() {
      try {
        const { status } = await getRecordingPermissionsAsync();
        if (status === 'granted') {
          setPermissionStatus('granted');
        } else if (status === 'denied') {
          setPermissionStatus('denied');
        } else {
          setPermissionStatus('undetermined');
        }
      } catch (err) {
        console.error('Error checking mic permission:', err);
      }
    }
    
    // Configure audio mode on mount
    setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    }).catch((err: any) => console.warn('Failed to configure Audio Mode on mount:', err));

    checkPermission();
  }, []);

  const requestMicPermission = async (): Promise<boolean> => {
    try {
      const { status } = await requestRecordingPermissionsAsync();
      if (status === 'granted') {
        setPermissionStatus('granted');
        setError(null);
        return true;
      } else {
        setPermissionStatus('denied');
        setError('Microphone permission denied. Speak functions are disabled.');
        return false;
      }
    } catch (err) {
      console.error('Error requesting mic permission:', err);
      setError('Could not request microphone permission.');
      return false;
    }
  };

  const startRecording = async () => {
    try {
      setError(null);
      setAudioBase64(null);
      setAudioUri(null);

      // Check permission
      let { status } = await getRecordingPermissionsAsync();
      if (status !== 'granted') {
        const granted = await requestMicPermission();
        if (!granted) return;
      }

      // Configure iOS/Android recording mode
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      // Start recording using expo-audio Recorder API
      await recorder.record();

    } catch (err: any) {
      console.error('Failed to start recording:', err);
      setError(err?.message || 'Failed to start microphone recording.');
    }
  };

  const stopRecording = async (): Promise<{ uri: string | null; base64: string | null } | null> => {
    try {
      if (!recorderState.isRecording) return null;

      // Stop recording
      await recorder.stop();
      
      const uri = recorder.uri;
      setAudioUri(uri);

      // Deactivate recording audio mode
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      let base64String = null;
      if (uri) {
        if (Platform.OS === 'web') {
          // On Web, fetch the blob and convert to base64
          const response = await fetch(uri);
          const blob = await response.blob();
          base64String = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              const base64 = result.split(',')[1];
              resolve(base64);
            };
            reader.readAsDataURL(blob);
          });
        } else {
          // On Native (iOS/Android), read file with FileSystem
          base64String = await FileSystem.readAsStringAsync(uri, {
            encoding: 'base64',
          });
        }
      }

      setAudioBase64(base64String);
      return { uri, base64: base64String };
    } catch (err: any) {
      console.error('Failed to stop recording:', err);
      setError('Failed to process recorded audio.');
      return null;
    }
  };

  const resetRecorder = () => {
    setAudioBase64(null);
    setAudioUri(null);
    setError(null);
    // Note: useAudioRecorder takes care of native state disposal, so we just clear our UI states.
  };

  return {
    isRecording: recorderState.isRecording,
    recordingDuration: Math.floor(recorderState.currentTime),
    permissionStatus,
    audioBase64,
    audioUri,
    error,
    requestMicPermission,
    startRecording,
    stopRecording,
    resetRecorder,
  };
}
