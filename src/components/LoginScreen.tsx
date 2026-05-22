import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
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

import { Colors, Fonts, Spacing } from '../constants/theme';
import { useAuth } from '../services/auth-context';

export default function LoginScreen() {
  const { login, register } = useAuth();

  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick Demo Login Action
  const handleDemoLogin = async () => {
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await login('demo@vaani.ai', 'password123');
      if (!result.success) {
        setErrorMessage(result.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Handler (Login or Register)
  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please fill in all fields.');
      return;
    }

    if (!isLogin && !name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      if (isLogin) {
        const result = await login(email.trim(), password);
        if (!result.success) {
          setErrorMessage(result.message);
        }
      } else {
        const result = await register(name.trim(), email.trim(), password);
        if (!result.success) {
          setErrorMessage(result.message);
        } else {
          Alert.alert('Welcome!', 'Your account has been created successfully!');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardContainer}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo / Brand Header */}
          <View style={styles.logoContainer}>
            <View style={styles.logoBadge}>
              <Ionicons name="chatbubbles" size={32} color={Colors.white} />
            </View>
            <Text style={styles.brandTitle}>Vaani</Text>
            <Text style={styles.brandSubtitle}>High-Fidelity Indian Voice Translator</Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Toggle Header */}
            <View style={styles.toggleRow}>
              <TouchableOpacity
                onPress={() => {
                  setIsLogin(true);
                  setErrorMessage(null);
                }}
                style={[styles.toggleBtn, isLogin && styles.toggleBtnActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleText, isLogin && styles.toggleTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setIsLogin(false);
                  setErrorMessage(null);
                }}
                style={[styles.toggleBtn, !isLogin && styles.toggleBtnActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleText, !isLogin && styles.toggleTextActive]}>
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            {/* Error Message Display */}
            {errorMessage && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={18} color="#D90429" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Form Fields */}
            <View style={styles.formContainer}>
              {/* Name Field (Sign Up Only) */}
              {!isLogin && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="person-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Rahul Sharma"
                      placeholderTextColor={Colors.textSecondary}
                      value={name}
                      onChangeText={(val) => {
                        setName(val);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      autoCapitalize="words"
                      autoCorrect={false}
                    />
                  </View>
                </View>
              )}

              {/* Email Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. rahul@domain.com"
                    placeholderTextColor={Colors.textSecondary}
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color={Colors.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Min. 6 characters"
                    placeholderTextColor={Colors.textSecondary}
                    value={password}
                    onChangeText={(val) => {
                      setPassword(val);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={Colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={submitting}
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                activeOpacity={0.8}
              >
                {submitting ? (
                  <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {isLogin ? 'Sign In to Vaani' : 'Create Account'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Demo Login Option */}
          <View style={styles.demoCard}>
            <View style={styles.demoHeader}>
              <View style={styles.demoBadge}>
                <Ionicons name="sparkles" size={14} color={Colors.accent} />
                <Text style={styles.demoBadgeText}>Developer Test</Text>
              </View>
              <Text style={styles.demoTitle}>Quick Demo Log In</Text>
            </View>
            <Text style={styles.demoDesc}>
              Skip registration and instantly access all translator features with our pre-configured sandbox account.
            </Text>

            <TouchableOpacity
              onPress={handleDemoLogin}
              disabled={submitting}
              style={styles.demoButton}
              activeOpacity={0.7}
            >
              <Ionicons name="play-forward-circle" size={18} color={Colors.white} />
              <Text style={styles.demoButtonText}>Use Sandbox Account</Text>
            </TouchableOpacity>
          </View>

          {/* Terms Footer */}
          <Text style={styles.footerTerms}>
            By signing in, you agree to Vaani's secure audio transcription processing rules.
          </Text>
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
  },
  scrollContent: {
    padding: Spacing.four,
    justifyContent: 'center',
    flexGrow: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.four,
    marginTop: Spacing.two,
  },
  logoBadge: {
    backgroundColor: Colors.accent,
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    marginBottom: Spacing.two,
  },
  brandTitle: {
    fontFamily: Fonts.heading,
    fontSize: 32,
    color: Colors.primary,
    letterSpacing: 1.5,
  },
  brandSubtitle: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.three,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    marginBottom: Spacing.three,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F6',
    borderRadius: 25,
    padding: 4,
    marginBottom: Spacing.three,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 21,
  },
  toggleBtnActive: {
    backgroundColor: Colors.cardBackground,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  toggleText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  toggleTextActive: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    borderWidth: 0.5,
    borderColor: '#FFE4E6',
    borderRadius: Spacing.one,
    padding: Spacing.two,
    marginBottom: Spacing.three,
    gap: Spacing.one,
  },
  errorText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: '#D90429',
    flex: 1,
  },
  formContainer: {
    gap: Spacing.two,
  },
  inputGroup: {
    marginBottom: Spacing.one,
  },
  inputLabel: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    color: Colors.primary,
    marginBottom: 6,
    paddingLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.two,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.primary,
    height: '100%',
  },
  eyeIcon: {
    paddingLeft: 10,
  },
  submitButton: {
    backgroundColor: Colors.accent,
    borderRadius: 26,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
    elevation: 3,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#FDA4AF',
    elevation: 0,
    shadowOpacity: 0,
  },
  submitButtonText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.white,
  },
  demoCard: {
    backgroundColor: '#EEF2F6',
    borderRadius: Spacing.three,
    padding: Spacing.three + 2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    marginBottom: Spacing.three,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: 6,
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 0.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    gap: 4,
  },
  demoBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.accent,
  },
  demoTitle: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    color: Colors.primary,
  },
  demoDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginBottom: Spacing.two,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 20,
    height: 40,
    gap: Spacing.one,
    elevation: 1,
  },
  demoButtonText: {
    fontFamily: Fonts.heading,
    fontSize: 13,
    color: Colors.white,
  },
  footerTerms: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.one,
    lineHeight: 15,
  },
});
