import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LANGUAGES } from '../constants/languages';
import { Colors, Fonts, Spacing } from '../constants/theme';

interface LangPickerProps {
  selectedLanguage: string;
  onSelectLanguage: (langCode: string) => void;
}

export function LangPicker({ selectedLanguage, onSelectLanguage }: LangPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Input Language</Text>

      <View style={styles.chipsContainer}>
        {LANGUAGES.map((lang) => {
          const isSelected = lang.code === selectedLanguage;
          return (
            <TouchableOpacity
              key={lang.code}
              activeOpacity={0.7}
              onPress={() => onSelectLanguage(lang.code)}
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected,
              ]}
            >
              <Text style={styles.flag}>{lang.flag}</Text>
              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.nameText,
                    isSelected ? styles.textSelected : styles.textUnselected,
                  ]}
                >
                  {lang.name}
                </Text>
                {lang.nativeName !== lang.name && (
                  <Text
                    style={[
                      styles.nativeText,
                      isSelected ? styles.textSelectedSecondary : styles.textUnselectedSecondary,
                    ]}
                  >
                    {lang.nativeName}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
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
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    paddingHorizontal: Spacing.one,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
    borderWidth: 1,
    flex: 1,
    minWidth: '45%',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    gap: Spacing.one,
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
  flag: {
    fontSize: 20,
  },
  textContainer: {
    flexDirection: 'column',
  },
  nameText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
  },
  nativeText: {
    fontFamily: Fonts.body,
    fontSize: 10,
    marginTop: -2,
  },
  textUnselected: {
    color: Colors.primary,
  },
  textSelected: {
    color: Colors.white,
  },
  textUnselectedSecondary: {
    color: Colors.textSecondary,
  },
  textSelectedSecondary: {
    color: '#CBD5E1',
  },
});
