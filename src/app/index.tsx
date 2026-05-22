import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DEFAULT_LANGUAGE } from '../constants/languages';
import { DEFAULT_MODE } from '../constants/modes';
import { Colors, Fonts, Spacing } from '../constants/theme';
import { DEFAULT_TONE } from '../constants/tones';

import { LangPicker } from '../components/LangPicker';
import { MicButton } from '../components/MicButton';
import { ModePicker } from '../components/ModePicker';
import { OutputCard } from '../components/OutputCard';
import { TonePicker } from '../components/TonePicker';

import { useRecorder } from '../hooks/useRecorder';
import { useTranslator } from '../hooks/useTranslator';
import { useAuth } from '../services/auth-context';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();

  // Pickers States
  const [language, setLanguage] = useState<string>(DEFAULT_LANGUAGE);
  const [mode, setMode] = useState<string>(DEFAULT_MODE);
  const [tone, setTone] = useState<string>(DEFAULT_TONE);

  // Input text state
  const [text, setText] = useState<string>('');

  // Audio and translation hooks
  const recorder = useRecorder();
  const translator = useTranslator();

  // Load preferences from Settings whenever screen gains focus
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const storedLang = await AsyncStorage.getItem('vaani_default_language');
        const storedMode = await AsyncStorage.getItem('vaani_default_mode');
        const storedTone = await AsyncStorage.getItem('vaani_default_tone');

        if (storedLang) setLanguage(storedLang);
        if (storedMode) setMode(storedMode);
        if (storedTone) setTone(storedTone);
      } catch (err) {
        console.warn('Failed to load default preferences:', err);
      }
    };

    // Load initially
    loadPreferences();

    // Reload when screen gains focus in Expo Router
    const unsubscribe = navigation.addListener('focus', () => {
      loadPreferences();
    });

    return unsubscribe;
  }, [navigation]);

  // Handle Recording Press
  const handleMicPress = async () => {
    if (recorder.isRecording) {
      const recorded = await recorder.stopRecording();
      if (recorded && recorded.base64) {
        // Clear text box to avoid conflict, prioritize voice
        setText('');
      }
    } else {
      // If user typed text, warn them that speaking will clear it
      if (text.trim().length > 0) {
        Alert.alert(
          'Switch to Voice',
          'Starting voice recording will clear the typed message. Continue?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Clear & Record',
              onPress: () => {
                setText('');
                recorder.startRecording();
              }
            }
          ]
        );
      } else {
        recorder.startRecording();
      }
    }
  };

  // Trigger Backend Translation
  const handleConvert = async () => {
    // Determine input type
    const hasVoice = !!recorder.audioBase64;
    const hasText = text.trim().length > 0;

    if (!hasVoice && !hasText) {
      Alert.alert('Input Required', 'Please speak into the microphone or type some text first.');
      return;
    }

    const params = {
      audioBase64: recorder.audioBase64,
      text: hasText ? text : undefined,
      language,
      mode,
      tone,
    };

    await translator.translate(params);
  };

  // Re-translate/Refresh current result
  const handleRefresh = async () => {
    if (translator.result) {
      const params = {
        audioBase64: recorder.audioBase64,
        text: text.trim().length > 0 ? text : undefined,
        language,
        mode,
        tone,
      };
      await translator.translate(params);
    }
  };

  // Reset/Clear everything
  const handleReset = () => {
    setText('');
    recorder.resetRecorder();
    translator.reset();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardContainer}
    >
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Vaani</Text>
          <Text style={styles.headerSubtitle}>Polished Indian Voice to English Translation</Text>
          {user && (
            <Text style={styles.userWelcome}>Welcome back, {user.name} 👋</Text>
          )}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 1. Pickers Section */}
          <LangPicker selectedLanguage={language} onSelectLanguage={setLanguage} />
          <ModePicker selectedMode={mode} onSelectMode={setMode} />
          <TonePicker selectedTone={tone} onSelectTone={setTone} />

          {/* 2. Input Box (Typed Text OR Voice status) */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Your Message</Text>

            {recorder.audioBase64 ? (
              <View style={styles.voicePreviewContainer}>
                <View style={styles.voiceBadge}>
                  <View style={styles.voiceDot} />
                  <Text style={styles.voiceBadgeText}>Voice Recording Captured</Text>
                </View>
                <Text style={styles.voiceSubtext}>
                  Press Convert below to translate this recording to English.
                </Text>
                <TouchableOpacity
                  onPress={() => recorder.resetRecorder()}
                  style={styles.clearVoiceBtn}
                >
                  <Text style={styles.clearVoiceBtnText}>Discard & Type Text</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TextInput
                multiline
                numberOfLines={4}
                value={text}
                onChangeText={(val) => {
                  setText(val);
                  if (recorder.audioBase64) recorder.resetRecorder();
                }}
                placeholder="Type or paste your message in Hindi, Marathi, or Punjabi here..."
                placeholderTextColor={Colors.textSecondary}
                style={styles.textInput}
                textAlignVertical="top"
              />
            )}
          </View>

          {/* 3. Audio recorder button */}
          {!text && (
            <MicButton
              isRecording={recorder.isRecording}
              duration={recorder.recordingDuration}
              onPress={handleMicPress}
              disabled={translator.isLoading}
            />
          )}

          {/* Mic error notice */}
          {recorder.error && (
            <Text style={styles.micErrorText}>{recorder.error}</Text>
          )}

          {/* 4. Action Buttons */}
          <View style={styles.buttonRow}>
            {(text.trim().length > 0 || recorder.audioBase64 || translator.result) && (
              <TouchableOpacity
                onPress={handleReset}
                style={styles.resetButton}
                activeOpacity={0.7}
              >
                <Text style={styles.resetButtonText}>Clear</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleConvert}
              disabled={translator.isLoading || (!text.trim() && !recorder.audioBase64)}
              style={[
                styles.convertButton,
                (translator.isLoading || (!text.trim() && !recorder.audioBase64)) && styles.convertButtonDisabled
              ]}
              activeOpacity={0.8}
            >
              {translator.isLoading ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <Text style={styles.convertButtonText}>Convert to English</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* 5. Error Notice */}
          {translator.error && (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{translator.error}</Text>
            </View>
          )}

          {/* 6. Loading Skeleton */}
          {translator.isLoading && (
            <View style={styles.skeletonContainer}>
              <View style={styles.skeletonHeader} />
              <View style={styles.skeletonLineLarge} />
              <View style={styles.skeletonLineMedium} />
              <View style={styles.skeletonLineSmall} />
            </View>
          )}

          {/* 7. Output Display */}
          {translator.result && !translator.isLoading && (
            <View style={styles.outputSection}>
              {translator.result.transcript && (
                <View style={styles.transcriptCard}>
                  <Text style={styles.transcriptLabel}>What STT Heard:</Text>
                  <Text style={styles.transcriptText}>"{translator.result.transcript}"</Text>
                </View>
              )}

              <OutputCard
                mode={translator.result.mode}
                tone={translator.result.tone}
                language={translator.result.language}
                subject={translator.result.subject}
                body={translator.result.body}
                onRefresh={handleRefresh}
                originalText={text}
              />
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 26,
    color: Colors.white,
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 2,
    textAlign: 'center',
  },
  userWelcome: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.accent,
    marginTop: 6,
    textAlign: 'center',
    backgroundColor: 'rgba(233, 69, 96, 0.1)',
    paddingVertical: 3,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(233, 69, 96, 0.2)',
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.five + Spacing.four, // Account for bottom tab height
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginVertical: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardLabel: {
    fontFamily: Fonts.heading,
    fontSize: 13,
    color: Colors.primary,
    marginBottom: Spacing.two,
  },
  textInput: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.primary,
    minHeight: 100,
    maxHeight: 180,
    padding: Spacing.one,
  },
  voicePreviewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
  },
  voiceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2F6',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 20,
    gap: Spacing.one,
  },
  voiceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  voiceBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.primary,
  },
  voiceSubtext: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.two,
    marginHorizontal: Spacing.three,
  },
  clearVoiceBtn: {
    marginTop: Spacing.three,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
  },
  clearVoiceBtnText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  micErrorText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.accent,
    textAlign: 'center',
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginVertical: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  convertButton: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: 28,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  convertButtonDisabled: {
    backgroundColor: '#FDA4AF',
    elevation: 0,
    shadowOpacity: 0,
  },
  convertButtonText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.white,
  },
  resetButton: {
    backgroundColor: Colors.white,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  errorCard: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FFE4E6',
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginVertical: Spacing.two,
  },
  errorText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: '#D90429',
    textAlign: 'center',
  },
  outputSection: {
    marginTop: Spacing.two,
  },
  transcriptCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.three,
    marginBottom: Spacing.two,
  },
  transcriptLabel: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  transcriptText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.primary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  skeletonContainer: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginVertical: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.two,
  },
  skeletonHeader: {
    height: 15,
    width: '40%',
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
  },
  skeletonLineLarge: {
    height: 12,
    width: '95%',
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    marginTop: Spacing.one,
  },
  skeletonLineMedium: {
    height: 12,
    width: '85%',
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
  },
  skeletonLineSmall: {
    height: 12,
    width: '60%',
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
  },
});
