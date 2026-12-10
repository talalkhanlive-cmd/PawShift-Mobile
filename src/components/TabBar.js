/**
 * TabBar.js
 * ------------------------------------------------------------------
 * Bottom navigation with exactly three tabs, styled like a native tab
 * bar: white, thin divider on top, equal-width text tabs.
 *
 * The active tab is shown in THREE ways, so colour is not the only
 * signal: green colour, semibold text and a solid bar above the label.
 * Screen readers also get accessibilityState={{ selected: true }}.
 *
 * Text labels only — no icon library is needed, and a word is clearer
 * than an icon for occasional and older users.
 *
 * We use plain React state instead of a navigation library: with only
 * three screens this is easier to understand and needs no extra
 * dependencies.
 *
 * UI-NAV-01 | REQ-NAV-01  Tab bar
 * UI-NAV-02 | REQ-NAV-01  "Schedule" tab
 * UI-NAV-03 | REQ-NAV-01  "Shift" tab
 * UI-NAV-04 | REQ-NAV-01  "Cat care" tab
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import { colors, hairline, spacing } from '../theme';

export const TABS = [
  { key: 'schedule', label: 'Schedule', uiId: 'UI-NAV-02' },
  { key: 'details', label: 'Shift', uiId: 'UI-NAV-03' },
  { key: 'cats', label: 'Cat care', uiId: 'UI-NAV-04' },
];

export default function TabBar({ activeTab, onChange, bottomInset }) {
  return (
    <View style={[styles.bar, { paddingBottom: bottomInset }]} testID="UI-NAV-01" accessibilityRole="tablist">
      {TABS.map((tab) => {
        const active = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            testID={tab.uiId}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            {/* Indicator bar: visible only on the active tab */}
            <View style={[styles.indicator, active && styles.indicatorActive]} />
            <AppText bold={active} color={active ? colors.green : colors.text} style={styles.label}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: hairline,
    borderTopColor: colors.border,
  },
  tab: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.s,
  },
  indicator: { alignSelf: 'stretch', height: 3, marginBottom: spacing.s, backgroundColor: 'transparent' },
  indicatorActive: { backgroundColor: colors.green },
  label: { textAlign: 'center' },
  pressed: { backgroundColor: colors.background },
});
