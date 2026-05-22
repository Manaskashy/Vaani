import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LANGUAGES } from '../constants/languages';
import { MODES } from '../constants/modes';
import { Colors, Fonts, Spacing } from '../constants/theme';
import { TONES } from '../constants/tones';
import { useAuth } from '../services/auth-context';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [defaultLang, setDefaultLang] = useState<string>('hi-IN');
  const [defaultMode, setDefaultMode] = useState<string>('whatsapp');
  const [defaultTone, setDefaultTone] = useState<string>('formal');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of Vaani?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => logout() }
      ]
    );
  };

  // Load saved default preferences
  useEffect(() => {
    async function loadDefaults() {
      try {
        const storedLang = await AsyncStorage.getItem('vaani_default_language');
        const storedMode = await AsyncStorage.getItem('vaani_default_mode');
        const storedTone = await AsyncStorage.getItem('vaani_default_tone');

        if (storedLang) setDefaultLang(storedLang);
        if (storedMode) setDefaultMode(storedMode);
        if (storedTone) setDefaultTone(storedTone);
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDefaults();
  }, []);

  // Update default language preference
  const updateDefaultLang = async (langCode: string) => {
    try {
      setDefaultLang(langCode);
      await AsyncStorage.setItem('vaani_default_language', langCode);
    } catch (err) {
      console.error(err);
    }
  };

  // Update default output mode preference
  const updateDefaultMode = async (modeId: string) => {
    try {
      setDefaultMode(modeId);
      await AsyncStorage.setItem('vaani_default_mode', modeId);
    } catch (err) {
      console.error(err);
    }
  };

  // Update default tone preference
  const updateDefaultTone = async (toneId: string) => {
    try {
      setDefaultTone(toneId);
      await AsyncStorage.setItem('vaani_default_tone', toneId);
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Banner */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>App Settings</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ACCOUNT PROFILE SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Account Profile</Text>
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user?.name ? user.name.substring(0, 2).toUpperCase() : 'US'}
                </Text>
              </View>
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>{user?.name || 'Vaani User'}</Text>
                <Text style={styles.profileEmail}>{user?.email || 'user@vaani.in'}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleLogout}
              style={styles.logoutButton}
              activeOpacity={0.7}
            >
              <Ionicons name="log-out-outline" size={18} color={Colors.accent} />
              <Text style={styles.logoutButtonText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SECTION 1: Defaults */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Default Preferences</Text>
          <Text style={styles.sectionDesc}>
            These selections will be automatically pre-selected every time you open the translation tab.
          </Text>

          {/* Default Language Selector Dropdown/Row */}
          <Text style={styles.pickerLabel}>Default Input Language</Text>
          <View style={styles.pickerContainer}>
            {LANGUAGES.map((lang) => {
              const isSelected = lang.code === defaultLang;
              return (
                <TouchableOpacity
                  key={lang.code}
                  onPress={() => updateDefaultLang(lang.code)}
                  style={[styles.pickerItem, isSelected && styles.pickerItemSelected]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.flag}>{lang.flag}</Text>
                  <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
                    {lang.name}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={Colors.accent} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Default Platform Output Mode Selector */}
          <Text style={styles.pickerLabel}>Default Delivery Platform</Text>
          <View style={styles.pickerContainer}>
            {MODES.map((m) => {
              const isSelected = m.id === defaultMode;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => updateDefaultMode(m.id)}
                  style={[styles.pickerItem, isSelected && styles.pickerItemSelected]}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={m.icon as any}
                    size={16}
                    color={isSelected ? Colors.accent : Colors.textSecondary}
                  />
                  <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
                    {m.name}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={Colors.accent} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Default Tone Selector */}
          <Text style={styles.pickerLabel}>Default Speech Tone</Text>
          <View style={styles.pickerContainer}>
            {TONES.map((t) => {
              const isSelected = t.id === defaultTone;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => updateDefaultTone(t.id)}
                  style={[styles.pickerItem, isSelected && styles.pickerItemSelected]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.flag}>{t.emoji}</Text>
                  <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
                    {t.name}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={Colors.accent} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* SECTION 2: App Details */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Application Information</Text>

          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>App Name</Text>
              <Text style={styles.infoValue}>Vaani Voice Translator</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>App Version</Text>
              <Text style={styles.infoValue}>1.0.0 (Expo SDK 55)</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Features Supported</Text>
              <Text style={styles.infoValue}>Google Speech STT + Claude 3.5 Sonnet</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Local Cache</Text>
              <Text style={styles.infoValue}>AsyncStorage History</Text>
            </View>
          </View>
        </View>

        {/* Brand Footer */}
        <View style={styles.footerContainer}>
          <Ionicons name="heart" size={14} color={Colors.accent} />
          <Text style={styles.footerText}>Developed with Vaani Translation Engine</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    backgroundColor: Colors.primary,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.five + Spacing.four,
  },
  profileCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarText: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    color: Colors.accent,
  },
  profileDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  profileName: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    color: Colors.primary,
  },
  profileEmail: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  logoutButtonText: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    color: Colors.accent,
  },
  section: {
    marginBottom: Spacing.four,
  },
  sectionHeader: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    color: Colors.primary,
    marginBottom: Spacing.one,
  },
  sectionDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.two,
    lineHeight: 16,
  },
  pickerLabel: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
    paddingLeft: 4,
  },
  pickerContainer: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    gap: Spacing.one,
  },
  pickerItemSelected: {
    backgroundColor: '#EEF2F6',
  },
  flag: {
    fontSize: 16,
  },
  itemText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.primary,
    flex: 1,
  },
  itemTextSelected: {
    fontFamily: Fonts.bodyBold,
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  infoLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.border,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.four,
    gap: 6,
  },
  footerText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textSecondary,
  },
});
