import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, Spacing } from '../constants/theme';
import { TONES } from '../constants/tones';

interface TonePickerProps {
  selectedTone: string;
  onSelectTone: (toneId: string) => void;
}

export function TonePicker({ selectedTone, onSelectTone }: TonePickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Speech Tone</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {TONES.map((tone) => {
          const isSelected = tone.id === selectedTone;
          return (
            <TouchableOpacity
              key={tone.id}
              activeOpacity={0.7}
              onPress={() => onSelectTone(tone.id)}
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected,
              ]}
            >
              <Text style={styles.emoji}>{tone.emoji}</Text>
              <View style={styles.labelContainer}>
                <Text
                  style={[
                    styles.nameText,
                    isSelected ? styles.textSelected : styles.textUnselected,
                  ]}
                >
                  {tone.name}
                </Text>
                <Text
                  style={[
                    styles.descText,
                    isSelected ? styles.descSelected : styles.descUnselected,
                  ]}
                  numberOfLines={1}
                >
                  {tone.description}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.two,
    width: '100%',
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    color: Colors.primary,
    marginBottom: Spacing.one,
    paddingHorizontal: Spacing.one,
  },
  scrollContent: {
    paddingHorizontal: Spacing.one,
    gap: Spacing.one,
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 16,
    gap: Spacing.one,
    marginRight: Spacing.one,
    borderWidth: 1,
    minWidth: 140,
    maxWidth: 180,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  chipUnselected: {
    backgroundColor: Colors.white,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    elevation: 3,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  emoji: {
    fontSize: 22,
  },
  labelContainer: {
    flexDirection: 'column',
    flex: 1,
  },
  nameText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
  },
  descText: {
    fontFamily: Fonts.body,
    fontSize: 9,
    marginTop: 1,
  },
  textUnselected: {
    color: Colors.primary,
  },
  textSelected: {
    color: Colors.white,
  },
  descUnselected: {
    color: Colors.textSecondary,
  },
  descSelected: {
    color: '#CBD5E1',
  },
});
