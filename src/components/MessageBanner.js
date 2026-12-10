/**
 * MessageBanner.js
 * ------------------------------------------------------------------
 * Confirmation / error / warning / info message.
 *
 * Design: a flat notice with a thick coloured bar on the left and a
 * short title WORD ("Done", "Not possible", …). No rounded card or
 * shadow, so it reads as a message about the content around it rather
 * than as another box. Meaning is carried by the title word, so colour
 * is only a supporting hint.
 *
 * accessibilityLiveRegion (Android) and accessibilityRole="alert"
 * make screen readers announce the message as soon as it appears.
 *
 * Props: type 'success' | 'error' | 'info' | 'warning', text, title, testID
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import AppText from './AppText';
import { colors, spacing } from '../theme';

const TYPES = {
  success: { bar: colors.green, bg: colors.greenTint, title: 'Done', titleColor: colors.green },
  error: { bar: colors.error, bg: colors.errorTint, title: 'Not possible', titleColor: colors.error },
  warning: { bar: colors.amber, bg: colors.amberTint, title: 'Important', titleColor: colors.amberText },
  info: { bar: colors.textMuted, bg: colors.white, title: 'Note', titleColor: colors.text },
};

export default function MessageBanner({ type = 'info', text, testID, title, style }) {
  if (!text) return null;
  const t = TYPES[type];
  return (
    <View
      testID={testID}
      style={[styles.box, { backgroundColor: t.bg, borderLeftColor: t.bar }, style]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <AppText bold color={t.titleColor}>
        {title || t.title}
      </AppText>
      <AppText>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderLeftWidth: 4,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
});
