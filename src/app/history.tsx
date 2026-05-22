import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useNavigation } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts, Spacing } from '../constants/theme';
import { clearAllHistory, deleteHistoryItem, getHistory, HistoryItem } from '../services/storage';

export default function HistoryScreen() {
  const navigation = useNavigation();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load history from AsyncStorage
  const loadHistory = async () => {
    try {
      setIsLoading(true);
      const data = await getHistory();
      setHistory(data);
    } catch (err) {
      console.error('Failed to load history items:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Reload history whenever screen gains focus
  useEffect(() => {
    loadHistory();

    const unsubscribe = navigation.addListener('focus', () => {
      loadHistory();
    });

    return unsubscribe;
  }, [navigation]);

  // Toggle Accordion expansion
  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  // Handle single item deletion
  const handleDeleteItem = (id: string) => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this translation from your history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteHistoryItem(id);
            if (success) {
              setHistory((prev) => prev.filter((item) => item.id !== id));
              if (expandedId === id) setExpandedId(null);
            }
          }
        }
      ]
    );
  };

  // Handle clear all history
  const handleClearAll = () => {
    if (history.length === 0) return;

    Alert.alert(
      'Clear All History',
      'This will permanently delete all translation history. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            const success = await clearAllHistory();
            if (success) {
              setHistory([]);
              setExpandedId(null);
            }
          }
        }
      ]
    );
  };

  // Clipboard copy inside card
  const handleCopy = async (item: HistoryItem) => {
    try {
      const textToCopy = item.subject
        ? `Subject: ${item.subject}\n\n${item.body}`
        : item.body;
      await Clipboard.setStringAsync(textToCopy);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Share text inside card
  const handleShare = async (item: HistoryItem) => {
    try {
      const shareContent = item.subject
        ? { title: item.subject, message: `Subject: ${item.subject}\n\n${item.body}` }
        : { message: item.body };
      await Share.share(shareContent);
    } catch (err) {
      console.error('Failed to share item:', err);
    }
  };

  // Get Mode Icon name
  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'whatsapp': return 'logo-whatsapp';
      case 'email': return 'mail-outline';
      case 'slack': return 'chatbubbles-outline';
      case 'linkedin': return 'logo-linkedin';
      case 'sms': return 'phone-portrait-outline';
      default: return 'document-text-outline';
    }
  };

  // Helper to format date
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Render Single Translation Card
  const renderHistoryItem = ({ item }: { item: HistoryItem }) => {
    const isExpanded = item.id === expandedId;
    const isWhatsApp = item.mode === 'whatsapp';
    const isEmailOrLetter = item.mode === 'email' || item.mode === 'complaint_letter';

    return (
      <View style={[styles.card, isExpanded && styles.cardExpanded]}>
        {/* Accordion Toggle Header */}
        <TouchableOpacity
          onPress={() => toggleExpand(item.id)}
          activeOpacity={0.7}
          style={styles.itemHeader}
        >
          <View style={styles.headerLeft}>
            <View style={[styles.iconBadge, isWhatsApp && styles.whatsappIconBadge]}>
              <Ionicons
                name={getModeIcon(item.mode) as any}
                size={18}
                color={isWhatsApp ? '#128C7E' : Colors.primary}
              />
            </View>
            <View style={styles.metadataContainer}>
              <Text style={styles.snippetText} numberOfLines={1}>
                {item.originalText || item.originalTranscript || 'Spoken Message'}
              </Text>
              <Text style={styles.timeText}>{formatDate(item.timestamp)}</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.badgeLabel}>{item.mode}</Text>
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.textSecondary}
            />
          </View>
        </TouchableOpacity>

        {/* Expanded Accordion Body */}
        {isExpanded && (
          <View style={[styles.itemBody, isWhatsApp ? styles.whatsappBody : styles.normalBody]}>
            {/* Input Transcript snippet */}
            <View style={styles.bodyInputBlock}>
              <Text style={styles.sectionLabel}>Source ({item.language}):</Text>
              <Text style={styles.bodyInputText}>"{item.originalText || item.originalTranscript}"</Text>
            </View>

            {/* Separator line */}
            <View style={styles.divider} />

            {/* Translated output */}
            <View style={styles.bodyOutputBlock}>
              <Text style={styles.sectionLabel}>English Translation ({item.tone}):</Text>

              {isEmailOrLetter && item.subject ? (
                <View style={styles.expandedSubjectBox}>
                  <Text style={styles.expandedSubjectLabel}>Subject:</Text>
                  <Text style={styles.expandedSubjectText}>{item.subject}</Text>
                </View>
              ) : null}

              <Text style={[styles.expandedBodyText, isWhatsApp && styles.whatsappText]}>
                {item.body}
              </Text>
            </View>

            {/* Interactive footer actions inside card */}
            <View style={styles.cardActions}>
              <TouchableOpacity
                onPress={() => handleDeleteItem(item.id)}
                style={styles.deleteButton}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>

              <View style={styles.rightActions}>
                <TouchableOpacity
                  onPress={() => handleShare(item)}
                  style={styles.actionBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="share-social-outline" size={16} color={Colors.textSecondary} />
                  <Text style={styles.actionBtnText}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleCopy(item)}
                  style={[styles.actionBtn, styles.copyBtn]}
                  activeOpacity={0.7}
                >
                  {copiedId === item.id ? (
                    <>
                      <Ionicons name="checkmark" size={16} color={Colors.success} />
                      <Text style={[styles.actionBtnText, { color: Colors.success }]}>Copied</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="copy-outline" size={16} color={Colors.primary} />
                      <Text style={[styles.actionBtnText, { color: Colors.primary }]}>Copy</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Banner */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Translation History</Text>
        {history.length > 0 && (
          <TouchableOpacity
            onPress={handleClearAll}
            style={styles.clearAllBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-bin-outline" size={16} color={Colors.white} />
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={64} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Translations Saved Yet</Text>
          <Text style={styles.emptySubtitle}>
            Translate some voice recordings or text, and they will automatically appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderHistoryItem}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(233, 69, 96, 0.9)',
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: 8,
    gap: Spacing.one,
  },
  clearAllText: {
    fontFamily: Fonts.bodyMedium,
    color: Colors.white,
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    fontFamily: Fonts.body,
    color: Colors.textSecondary,
    marginTop: Spacing.two,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.one,
    backgroundColor: Colors.background,
  },
  list: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emptyTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
    marginTop: Spacing.two,
  },
  emptySubtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  listContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.five + Spacing.four,
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Spacing.two,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardExpanded: {
    borderColor: '#CBD5E1',
    elevation: 2,
    shadowOpacity: 0.1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.two,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: Spacing.one,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappIconBadge: {
    backgroundColor: '#E7FFDB',
  },
  metadataContainer: {
    flexDirection: 'column',
    flex: 1,
  },
  snippetText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.primary,
    maxWidth: '90%',
  },
  timeText: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  badgeLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.textSecondary,
    backgroundColor: '#EEF2F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    textTransform: 'uppercase',
  },
  itemBody: {
    padding: Spacing.three,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
  },
  normalBody: {
    backgroundColor: '#F8FAFC',
  },
  whatsappBody: {
    backgroundColor: '#E7FFDB',
  },
  bodyInputBlock: {
    marginBottom: Spacing.two,
  },
  sectionLabel: {
    fontFamily: Fonts.heading,
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  bodyInputText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.border,
    marginVertical: Spacing.two,
  },
  bodyOutputBlock: {
    marginBottom: Spacing.two,
  },
  expandedSubjectBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderWidth: 0.5,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    padding: Spacing.one,
    marginVertical: Spacing.one,
  },
  expandedSubjectLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.textSecondary,
  },
  expandedSubjectText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.primary,
  },
  expandedBodyText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.primary,
    marginTop: 4,
  },
  whatsappText: {
    color: '#303030',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.three,
    paddingTop: Spacing.two,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: Spacing.half,
  },
  deleteButtonText: {
    fontFamily: Fonts.bodyMedium,
    color: '#EF4444',
    fontSize: 12,
  },
  rightActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 4,
    borderWidth: 0.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  copyBtn: {
    borderColor: Colors.primary,
  },
  actionBtnText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.textSecondary,
  },
});
