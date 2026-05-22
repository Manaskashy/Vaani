import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, Spacing } from '../constants/theme';

interface OutputCardProps {
  mode: string;
  tone: string;
  language: string;
  subject?: string;
  body: string;
  onRefresh?: () => void;
  originalText?: string;
}

export function OutputCard({ mode, tone, language, subject, body, onRefresh, originalText }: OutputCardProps) {
  const [copied, setCopied] = useState<boolean>(false);

  const getFullText = () => {
    if (subject) {
      return `Subject: ${subject}\n\n${body}`;
    }
    return body;
  };

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(getFullText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
      Alert.alert('Error', 'Failed to copy text to clipboard.');
    }
  };

  const handleShare = async () => {
    try {
      const shareContent = subject
        ? { title: subject, message: getFullText() }
        : { message: body };

      await Share.share(shareContent);
    } catch (err) {
      console.error('Failed to share:', err);
    }
  };

  const isWhatsApp = mode === 'whatsapp';
  const isEmailOrLetter = mode === 'email' || mode === 'complaint_letter';

  return (
    <View style={[styles.container, isWhatsApp && styles.whatsappContainer]}>
      {/* Platform/Mode Header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerTitleRow}>
          <Ionicons
            name={
              mode === 'whatsapp' ? 'logo-whatsapp' :
                mode === 'email' ? 'mail-outline' :
                  mode === 'slack' ? 'chatbubbles-outline' :
                    mode === 'linkedin' ? 'logo-linkedin' :
                      mode === 'sms' ? 'phone-portrait-outline' : 'document-text-outline'
            }
            size={18}
            color={isWhatsApp ? '#128C7E' : Colors.primary}
          />
          <Text style={[styles.headerLabel, isWhatsApp && styles.whatsappHeaderLabel]}>
            {mode.replace('_', ' ').toUpperCase()} • {tone.toUpperCase()}
          </Text>
        </View>

        {/* Action icons */}
        <View style={styles.actionRow}>
          {onRefresh && (
            <TouchableOpacity onPress={onRefresh} style={styles.actionIcon} activeOpacity={0.7}>
              <Ionicons name="refresh" size={20} color={isWhatsApp ? '#128C7E' : Colors.textSecondary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleShare} style={styles.actionIcon} activeOpacity={0.7}>
            <Ionicons name="share-social-outline" size={20} color={isWhatsApp ? '#128C7E' : Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleCopy} style={[styles.actionIcon, styles.copyActionIcon]} activeOpacity={0.7}>
            {copied ? (
              <Ionicons name="checkmark-done" size={20} color={Colors.success} />
            ) : (
              <Ionicons name="copy-outline" size={20} color={isWhatsApp ? '#128C7E' : Colors.textSecondary} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Message Output Box */}
      <View style={[styles.bodyContainer, isWhatsApp ? styles.whatsappBody : styles.normalBody]}>
        {isEmailOrLetter && subject ? (
          <View style={styles.subjectContainer}>
            <Text style={styles.subjectLabel}>Subject:</Text>
            <Text style={styles.subjectText}>{subject}</Text>
          </View>
        ) : null}

        <ScrollView
          nestedScrollEnabled
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={[styles.bodyText, isWhatsApp && styles.whatsappText]}>
            {body}
          </Text>
        </ScrollView>

        {isWhatsApp && <View style={styles.whatsappTail} />}
      </View>

      {/* Copy Alert Toast */}
      {copied && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>Copied to clipboard!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginVertical: Spacing.two,
    width: '100%',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  whatsappContainer: {
    borderColor: '#C7EED8',
    backgroundColor: '#E7FFDB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
    paddingBottom: Spacing.one,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  headerLabel: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    color: Colors.primary,
    letterSpacing: 0.8,
  },
  whatsappHeaderLabel: {
    color: '#075E54',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  actionIcon: {
    padding: Spacing.half,
  },
  copyActionIcon: {
    marginLeft: Spacing.half,
  },
  bodyContainer: {
    position: 'relative',
    borderRadius: Spacing.one,
    padding: Spacing.two,
    minHeight: 120,
    maxHeight: 280,
  },
  normalBody: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  whatsappBody: {
    backgroundColor: '#DCF8C6',
    borderWidth: 1,
    borderColor: '#C7EED8',
    alignSelf: 'stretch',
  },
  whatsappTail: {
    position: 'absolute',
    right: -8,
    top: 10,
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#DCF8C6',
    transform: [{ rotate: '90deg' }],
  },
  subjectContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    paddingBottom: Spacing.one,
    marginBottom: Spacing.two,
  },
  subjectLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  subjectText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.primary,
    marginTop: 2,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.two,
  },
  bodyText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.primary,
  },
  whatsappText: {
    color: '#303030',
  },
  toastContainer: {
    position: 'absolute',
    bottom: -15,
    left: '30%',
    right: '30%',
    backgroundColor: '#334155',
    borderRadius: 20,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  toastText: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: Fonts.bodyMedium,
  },
});
