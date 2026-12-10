/**
 * ShiftRow.js
 * ------------------------------------------------------------------
 * One shift in the weekly timetable. The whole row is a button that
 * opens the Shift Details screen.
 *
 *   07:00 │ Morning feeding & cleaning            ›
 *   10:00 │ Jussi, Maria
 *         │ ✓ Full
 *
 * Design choices:
 *  - TIME FIRST, in its own column: volunteers scan a timetable by time.
 *  - Rows sit on a shared white list separated by thin dividers, like a
 *    native list, instead of each shift being a separate rounded card.
 *  - UNFILLED shifts stand out three ways: a light amber background, a
 *    thick amber bar on the left, and the words "○ x places open".
 *  - The current user's own name is written as "You", which is quicker
 *    to spot than a separate badge.
 *
 * UI-SCH-08-<shiftId> | REQ-SCH-06  Shift row (date/time/type/volunteer)
 * UI-SCH-09-<shiftId> | REQ-SCH-03  Status text on the row
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import ShiftStatusText, { getStatusParts } from './ShiftStatusText';
import { colors, hairline, spacing } from '../theme';
import { freePlaces, getShiftType, getSwapRequestsForShift } from '../logic/bookingRules';
import { getVolunteer } from '../data/volunteers';

export default function ShiftRow({ shift, swapRequests, currentUserId, onPress, isFirst }) {
  const type = getShiftType(shift);
  const unfilled = freePlaces(shift) > 0;
  const swaps = getSwapRequestsForShift(shift.id, swapRequests);

  // Volunteer names, with the current user shown as "You".
  // A name with a pending swap request gets "(swap)" after it.
  const names = shift.assignees.map((id) => {
    const name = id === currentUserId ? 'You' : getVolunteer(id)?.name ?? id;
    return swaps.some((r) => r.fromVolunteerId === id) ? `${name} (swap)` : name;
  });
  const volunteerText = names.length > 0 ? names.join(', ') : 'No volunteer yet';

  // One sentence for screen readers, so the row is read as a whole.
  const a11yLabel =
    `${shift.start} to ${shift.end}, ${type.label}. Volunteers: ${volunteerText}. ` +
    getStatusParts(shift, swapRequests, currentUserId)
      .map((p) => p.text.replace(/^[○✓⇄] /, ''))
      .join('. ');

  return (
    <Pressable
      testID={`UI-SCH-08-${shift.id}`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityHint="Opens shift details"
      style={({ pressed }) => [
        styles.row,
        !isFirst && styles.divider,
        unfilled && styles.unfilled,
        pressed && styles.pressed,
      ]}
    >
      {/* Time column */}
      <View style={styles.timeCol}>
        <AppText bold>{shift.start}</AppText>
        <AppText variant="small" color={colors.textMuted}>
          {shift.end}
        </AppText>
      </View>

      {/* Main column */}
      <View style={styles.main}>
        <AppText bold>{type.label}</AppText>
        <AppText variant="small" color={names.length > 0 ? colors.text : colors.textMuted} style={styles.line}>
          {volunteerText}
        </AppText>
        <ShiftStatusText
          testID={`UI-SCH-09-${shift.id}`}
          shift={shift}
          swapRequests={swapRequests}
          currentUserId={currentUserId}
        />
      </View>

      <AppText color={colors.textMuted} style={styles.chevron} accessibilityElementsHidden importantForAccessibility="no">
        ›
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    paddingVertical: spacing.m,
    paddingRight: spacing.m,
    paddingLeft: spacing.l - 4, // leaves room for the 4dp left bar
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
  },
  divider: { borderTopWidth: hairline, borderTopColor: colors.border },
  unfilled: { backgroundColor: colors.amberTint, borderLeftColor: colors.amber },
  pressed: { backgroundColor: colors.background },
  // minWidth (not width) lets the column grow with very large system text
  // instead of breaking "07:00" over two lines.
  timeCol: { minWidth: 64, marginRight: spacing.s },
  main: { flex: 1 },
  line: { marginTop: 2, marginBottom: 2 },
  chevron: { marginLeft: spacing.s, fontSize: 24, lineHeight: 26 },
});
