import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MODES } from '../constants/modes';
import { Colors, Fonts, Spacing } from '../constants/theme';

interface ModePickerProps {
  selectedMode: string;
  onSelectMode: (modeId: string) => void;
}

export function ModePicker({ selectedMode, onSelectMode }: ModePickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Deliver to Platform</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {MODES.map((mode) => {
          const isSelected = mode.id === selectedMode;
          return (
            <TouchableOpacity
              key={mode.id}
              activeOpacity={0.7}
              onPress={() => onSelectMode(mode.id)}
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected,
              ]}
            >
              <Ionicons
                name={mode.icon as any}
                size={18}
                color={isSelected ? Colors.white : Colors.textSecondary}
              />
              <Text
                style={[
                  styles.chipText,
                  isSelected ? styles.chipTextSelected : styles.chipTextUnselected,
                ]}
              >
                {mode.name}
              </Text>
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
    borderRadius: 24,
    gap: Spacing.one,
    marginRight: Spacing.one,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  chipUnselected: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
    borderWidth: 1,
    elevation: 3,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  chipText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
  },
  chipTextUnselected: {
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.white,
  },
});
