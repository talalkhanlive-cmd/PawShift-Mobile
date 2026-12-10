/**
 * AppHeader.js
 * ------------------------------------------------------------------
 * Compact top bar shown on all three screens, styled like a native
 * app bar: screen title on the left, "Large text" switch on the right,
 * a thin divider underneath. No brand banner or slogan — the user
 * already knows which app they opened.
 *
 * The "viewing as" line is hidden on the Schedule screen, because the
 * profile selector there already shows the same information.
 *
 * UI-HDR-01 | REQ-NAV-01  Header with screen title
 * UI-HDR-02 | REQ-SCH-02  Current demo profile ("Viewing as")
 * UI-HDR-03 | REQ-ACC-02  Large text switch
 */

import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import AppText from './AppText';
import { colors, hairline, spacing } from '../theme';

export default function AppHeader({ screenTitle, currentUser, showProfile, largeText, onToggleLargeText }) {
  return (
    <View style={styles.header} testID="UI-HDR-01">
      <View style={styles.titleBlock}>
        <AppText variant="title" bold accessibilityRole="header">
          {screenTitle}
        </AppText>
        {/* UI-HDR-02 | REQ-SCH-02: current demo profile */}
        {showProfile ? (
          <AppText testID="UI-HDR-02" variant="small" color={colors.textMuted}>
            Viewing as {currentUser.name} · {currentUser.roleLabel}
          </AppText>
        ) : null}
      </View>

      {/* UI-HDR-03 | REQ-ACC-02: large text switch; its label is always visible */}
      <View style={styles.switchRow}>
        <AppText variant="small" color={colors.text}>
          Large text
        </AppText>
        <Switch
          testID="UI-HDR-03"
          value={largeText}
          onValueChange={onToggleLargeText}
          accessibilityLabel="Large text"
          trackColor={{ false: colors.border, true: colors.green }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.border}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap', // with very large text the switch moves under the title
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderBottomWidth: hairline,
    borderBottomColor: colors.border,
  },
  titleBlock: { flexShrink: 1, marginRight: spacing.m },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
});
