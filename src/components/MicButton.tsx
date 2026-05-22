import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from 'react-native-reanimated';
import { Colors, Fonts, Spacing } from '../constants/theme';

interface MicButtonProps {
  isRecording: boolean;
  duration: number; // in seconds
  onPress: () => void;
  disabled?: boolean;
}

export function MicButton({ isRecording, duration, onPress, disabled = false }: MicButtonProps) {
  const scaleVal1 = useSharedValue(1);
  const scaleVal2 = useSharedValue(1);
  const opacityVal1 = useSharedValue(0.6);
  const opacityVal2 = useSharedValue(0.4);

  useEffect(() => {
    if (isRecording) {
      // Loop pulse animation 1
      scaleVal1.value = withRepeat(
        withTiming(2.2, { duration: 1500 }),
        -1, // infinite loops
        false // do not reverse, reset to start
      );
      opacityVal1.value = withRepeat(
        withTiming(0, { duration: 1500 }),
        -1,
        false
      );

      // Loop pulse animation 2 (staggered)
      timerRef.current = setTimeout(() => {
        scaleVal2.value = withRepeat(
          withTiming(2.2, { duration: 1500 }),
          -1,
          false
        );
        opacityVal2.value = withRepeat(
          withTiming(0, { duration: 1500 }),
          -1,
          false
        );
      }, 750);
    } else {
      // Reset values
      cancelAnimation(scaleVal1);
      cancelAnimation(scaleVal2);
      cancelAnimation(opacityVal1);
      cancelAnimation(opacityVal2);
      scaleVal1.value = 1;
      scaleVal2.value = 1;
      opacityVal1.value = 0;
      opacityVal2.value = 0;
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isRecording]);

  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Animated styles for pulsing rings
  const ringStyle1 = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleVal1.value }],
      opacity: opacityVal1.value,
    };
  });

  const ringStyle2 = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleVal2.value }],
      opacity: opacityVal2.value,
    };
  });

  // Format time (e.g. 0:05)
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttonWrapper}>
        {/* Animated concentric rings */}
        {isRecording && (
          <>
            <Animated.View style={[styles.ring, ringStyle1]} />
            <Animated.View style={[styles.ring, ringStyle2]} />
          </>
        )}

        {/* Central Button */}
        <Pressable
          onPress={onPress}
          disabled={disabled}
          style={({ pressed }) => [
            styles.button,
            isRecording ? styles.buttonRecording : styles.buttonIdle,
            pressed && styles.buttonPressed,
            disabled && styles.buttonDisabled,
          ]}
        >
          {isRecording ? (
            <Ionicons name="square" size={32} color={Colors.white} />
          ) : (
            <Ionicons name="mic" size={36} color={Colors.white} />
          )}
        </Pressable>
      </View>

      {/* Recording Duration Indicator */}
      {isRecording && (
        <Text style={styles.timerText}>
          Recording • {formatDuration(duration)}
        </Text>
      )}

      {!isRecording && (
        <Text style={styles.hintText}>
          Tap to speak your message
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.three,
  },
  buttonWrapper: {
    position: 'relative',
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accent,
    zIndex: 1,
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonIdle: {
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: '#2e2e4f',
  },
  buttonRecording: {
    backgroundColor: Colors.accent,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
  buttonDisabled: {
    backgroundColor: Colors.textSecondary,
    opacity: 0.5,
  },
  timerText: {
    fontFamily: Fonts.bodyMedium,
    color: Colors.accent,
    fontSize: 16,
    marginTop: Spacing.two,
    letterSpacing: 0.5,
  },
  hintText: {
    fontFamily: Fonts.body,
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: Spacing.two,
  },
});
