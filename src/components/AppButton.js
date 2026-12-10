/**
 * AppButton.js
 * ------------------------------------------------------------------
 * Touch-friendly button used everywhere in the app. Rectangular with
 * modest rounding (not pill-shaped), at least 48dp high, and it grows
 * taller when text is enlarged instead of clipping it.
 *
 * Variants are chosen so different KINDS of action look different:
 *   primary    filled green       → the main positive action (join, assign)
 *   secondary  green outline      → reversible / alternative actions (swap, reassign)
 *   danger     red outline + text → removes a booking (cancel, release)
 *   plain      text only          → navigation ("‹ Schedule", "Change")
 *
 * Props:
 *   label     text on the button (always visible — no icon-only buttons)
 *   onPress   function called when tapped
 *   variant   see above
 *   testID    unique UI ID, e.g. "UI-DET-11"
 *   accessibilityHint  optional extra explanation for screen readers
 *   textAlign 'center' (default) or 'left' for long labels
 *   selected  optional; announces selected state to screen readers
 */

import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors, radius, spacing, touchTarget } from '../theme';

const VARIANTS = {
  primary: { bg: colors.green, border: colors.green, text: colors.textOnGreen },
  secondary: { bg: colors.white, border: colors.green, text: colors.green },
  danger: { bg: colors.white, border: colors.error, text: colors.error },
  plain: { bg: 'transparent', border: 'transparent', text: colors.green },
};

export default function AppButton({
  label,
  onPress,
  variant = 'primary',
  testID,
  accessibilityHint,
  style,
  selected,
  textAlign = 'center',
}) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={selected !== undefined ? { selected } : undefined}
      // hitSlop makes the tappable area a little bigger than the visible button.
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        variant === 'plain' && styles.plain,
        { backgroundColor: v.bg, borderColor: v.border },
        pressed && styles.pressed,
        style,
      ]}
    >
      <AppText bold color={v.text} style={{ textAlign }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget, // grows taller automatically if text is scaled up
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.l,
    borderRadius: radius,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  // Text-only buttons need less padding: minHeight (48dp) still keeps the
  // touch target large, but a wrapped label no longer adds extra empty space.
  plain: { paddingHorizontal: spacing.xs, paddingVertical: spacing.xs },
  pressed: { opacity: 0.6 }, // simple pressed feedback, no animation
});
