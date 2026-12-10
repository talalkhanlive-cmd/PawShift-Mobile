/**
 * WeekStrip.js
 * ------------------------------------------------------------------
 * A one-row calendar of the week (Mon–Sun). Each day shows:
 *     Mon        ← weekday
 *     14         ← date
 *     ○ 2        ← number of shifts that day still needing volunteers
 *                  ("✓" when every shift is filled)
 *
 * Why: the coordinator can see at a glance WHERE the gaps are in the
 * week, before reading the detailed list. Days with gaps have an amber
 * underline AND the "○ number" symbol, so colour is not the only
 * signal. The symbols are short so all seven days fit on a 360dp
 * phone; the week label above the strip explains them, and screen
 * readers hear the full sentence ("2 unfilled shifts").
 *
 * Tapping a day scrolls the timetable below to that day (the screen
 * passes an onSelectDay function).
 *
 * On narrow phones or with large text the strip scrolls sideways
 * instead of squeezing or cutting the text.
 *
 * UI-SCH-12 | REQ-SCH-01, REQ-SCH-04  Week strip
 * UI-SCH-12-<date>                     One day in the strip
 */

import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import { colors, hairline, spacing } from '../theme';
import { WEEK_DAYS } from '../data/shifts';
import { freePlaces } from '../logic/bookingRules';
import { formatDateShort } from '../logic/format';

export default function WeekStrip({ shifts, onSelectDay }) {
  return (
    <ScrollView
      testID="UI-SCH-12"
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.strip}
      style={styles.container}
    >
      {WEEK_DAYS.map((date) => {
        // formatDateShort gives e.g. "Tue 15 Dec" → we need "Tue" and "15".
        const [weekday, dayNumber] = formatDateShort(date).split(' ');
        const unfilled = shifts.filter((s) => s.date === date && freePlaces(s) > 0).length;
        const label = unfilled > 0 ? `○ ${unfilled}` : '✓';
        return (
          <Pressable
            key={date}
            testID={`UI-SCH-12-${date}`}
            onPress={() => onSelectDay(date)}
            accessibilityRole="button"
            accessibilityLabel={`${formatDateShort(date)}: ${
              unfilled > 0 ? `${unfilled} unfilled ${unfilled === 1 ? 'shift' : 'shifts'}` : 'all shifts filled'
            }`}
            accessibilityHint="Scrolls to this day"
            style={({ pressed }) => [styles.day, pressed && styles.pressed]}
          >
            <AppText variant="small" color={colors.textMuted}>
              {weekday}
            </AppText>
            <AppText variant="heading" bold>
              {dayNumber}
            </AppText>
            <AppText variant="small" bold={unfilled > 0} color={unfilled > 0 ? colors.amberText : colors.textMuted}>
              {label}
            </AppText>
            {/* Underline marker: amber for days with gaps, none when full */}
            <View style={[styles.marker, unfilled > 0 && styles.markerOpen]} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderBottomWidth: hairline,
    borderBottomColor: colors.border,
    flexGrow: 0,
  },
  strip: { flexGrow: 1, paddingHorizontal: spacing.s },
  day: {
    flexGrow: 1,
    minWidth: 48, // 7 × 48 + padding ≈ 352dp: fits a 360dp phone; narrower screens scroll sideways
    alignItems: 'center',
    paddingTop: spacing.s,
    paddingHorizontal: 2,
  },
  marker: { height: 3, alignSelf: 'stretch', marginTop: spacing.xs, marginHorizontal: spacing.s },
  markerOpen: { backgroundColor: colors.amber },
  pressed: { backgroundColor: colors.background },
});
