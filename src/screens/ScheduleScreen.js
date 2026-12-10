/**
 * ScheduleScreen.js — SCREEN 1: Weekly Schedule
 * ------------------------------------------------------------------
 * Designed like a volunteer timetable, from top to bottom:
 *   1. Demo profile row (thin, ProfileSelector.js)
 *   2. Summary line: unfilled shifts (+ coordinator overview, or the
 *      user's next shift)
 *   3. Week strip: Mon–Sun with "x open" per day (WeekStrip.js)
 *   4. Filter: All / Open / My shifts (segmented control)
 *   5. The timetable: one section per day with compact shift rows
 *
 * This screen does not change any booking data itself; it only calls
 * the functions it receives from App.js (onSelectUser, onOpenShift,
 * onChangeFilter).
 *
 * UI IDs on this screen:
 *   UI-SCH-01 | REQ-SCH-01  Weekly schedule scroll area
 *   UI-SCH-02 | REQ-SCH-02  Demo profile selector (ProfileSelector.js)
 *   UI-SCH-03 | REQ-SCH-07  Coordinator overview
 *   UI-SCH-04 | REQ-SCH-04  Unfilled shifts count
 *   UI-SCH-05 | REQ-SCH-05  Filter control (-all / -open / -mine)
 *   UI-SCH-06-<date> | REQ-SCH-01  Day section
 *   UI-SCH-07 | REQ-SCH-05  Empty-filter message
 *   UI-SCH-08/09            Shift row + status (ShiftRow.js)
 *   UI-SCH-10 | REQ-SCH-08  Personal summary (next shift + role note)
 *   UI-SCH-11-<shiftId> | REQ-SCH-07  "Needs attention" item
 *   UI-SCH-11-toggle | REQ-SCH-07  Show / hide the "Needs attention" list
 *   UI-SCH-12 | REQ-SCH-01  Week strip (WeekStrip.js)
 */

import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import ShiftRow from '../components/ShiftRow';
import ProfileSelector from '../components/ProfileSelector';
import WeekStrip from '../components/WeekStrip';
import MessageBanner from '../components/MessageBanner';
import { colors, hairline, radius, spacing, touchTarget } from '../theme';
import { WEEK_DAYS } from '../data/shifts';
import { formatDateLong, formatDateShort } from '../logic/format';

/** "1 swap request" / "2 swap requests" */
function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}
import {
  freePlaces,
  getShiftType,
  getSwapRequestsForShift,
  getWeekSummary,
  isOnShift,
  timeToMinutes,
} from '../logic/bookingRules';

// The three filters. `test` decides whether a shift is shown.
// `empty` is the note shown on a day with no matching shifts.
const FILTERS = [
  { key: 'all', label: 'All', test: () => true, empty: 'No shifts planned' },
  { key: 'open', label: 'Open', test: (shift) => freePlaces(shift) > 0, empty: 'No open shifts' },
  { key: 'mine', label: 'My shifts', test: (shift, userId) => isOnShift(shift, userId), empty: 'No shifts for you' },
];

/** Sort shifts by date, then by start time. Returns a new array. */
function sortShifts(shifts) {
  return [...shifts].sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.start) - timeToMinutes(b.start));
}

export default function ScheduleScreen({ shifts, swapRequests, currentUser, filter, onChangeFilter, onSelectUser, onOpenShift }) {
  const summary = getWeekSummary(shifts, swapRequests);
  const isCoordinator = currentUser.role === 'coordinator';
  const activeFilter = FILTERS.find((f) => f.key === filter);
  const visible = sortShifts(shifts).filter((s) => activeFilter.test(s, currentUser.id));

  // --- Jumping to a day from the week strip -------------------------
  // Each day section reports its vertical position (onLayout); tapping
  // a day in the strip scrolls the list to that position.
  const scrollRef = useRef(null);
  const dayPositions = useRef({});
  function scrollToDay(date) {
    const y = dayPositions.current[date];
    if (y !== undefined) scrollRef.current?.scrollTo({ y, animated: false });
  }

  return (
    <ScrollView ref={scrollRef} testID="UI-SCH-01" contentContainerStyle={styles.content}>
      {/* UI-SCH-02 | REQ-SCH-02: demo profile selector (one thin row) */}
      <ProfileSelector currentUserId={currentUser.id} onSelect={onSelectUser} />

      {/* Summary: coordinator overview OR the user's own week */}
      {isCoordinator ? (
        <CoordinatorOverview shifts={shifts} swapRequests={swapRequests} summary={summary} onOpenShift={onOpenShift} />
      ) : (
        <PersonalSummary shifts={shifts} currentUser={currentUser} summary={summary} />
      )}

      {/* UI-SCH-12 | REQ-SCH-01: week at a glance. The label also explains
          the strip's symbols once. The strip shows where the WEEK needs
          help, so it is hidden under "My shifts": there it would only push
          the user's own shifts further down (important on small phones). */}
      {filter !== 'mine' ? (
        <>
          {/* After the coordinator's 48dp link no extra top gap is needed. */}
          <AppText variant="small" color={colors.textMuted} style={[styles.weekLabel, isCoordinator && styles.weekLabelTight]}>
            Week 51 · 14–20 Dec · ○ unfilled shifts · ✓ all filled
          </AppText>
          <WeekStrip shifts={shifts} onSelectDay={scrollToDay} />
        </>
      ) : null}

      {/* UI-SCH-05 | REQ-SCH-05: filters as one segmented control */}
      <View style={styles.segmented} testID="UI-SCH-05" accessibilityRole="radiogroup">
        {FILTERS.map((f, i) => {
          const count = shifts.filter((s) => f.test(s, currentUser.id)).length;
          const selected = f.key === filter;
          return (
            <Pressable
              key={f.key}
              testID={`UI-SCH-05-${f.key}`}
              onPress={() => onChangeFilter(f.key)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${f.label} shifts, ${count}`}
              style={[styles.segment, i > 0 && styles.segmentDivider, selected && styles.segmentSelected]}
            >
              <AppText bold={selected} color={selected ? colors.textOnGreen : colors.text} style={styles.center}>
                {f.label}
              </AppText>
              <AppText variant="small" color={selected ? colors.textOnGreen : colors.textMuted} style={styles.center}>
                {count}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* UI-SCH-07 | REQ-SCH-05: message when the filter matches nothing */}
      {visible.length === 0 ? (
        <MessageBanner
          testID="UI-SCH-07"
          style={styles.emptyMessage}
          type="info"
          text={
            filter === 'mine'
              ? isCoordinator
                ? 'Coordinators are not booked on shifts. Choose "All" or "Open".'
                : 'You have no shifts this week. Choose "Open" to find one.'
              : 'Every shift this week is filled.'
          }
        />
      ) : null}

      {/* UI-SCH-06-<date> | REQ-SCH-01: the timetable, one section per day.
          Every day is always listed (so the strip can jump to it); a day
          without matching shifts collapses to a single header line. */}
      {WEEK_DAYS.map((date) => {
        const dayShifts = visible.filter((s) => s.date === date);
        const allOfDay = shifts.filter((s) => s.date === date);
        const unfilledOfDay = allOfDay.filter((s) => freePlaces(s) > 0).length;
        return (
          <View
            key={date}
            testID={`UI-SCH-06-${date}`}
            onLayout={(e) => {
              dayPositions.current[date] = e.nativeEvent.layout.y;
            }}
          >
            <View style={styles.dayHeader}>
              <AppText bold accessibilityRole="header" style={styles.dayTitle}>
                {formatDateLong(date).replace(/ \d{4}$/, '')}
              </AppText>
              {dayShifts.length === 0 ? (
                <AppText variant="small" color={colors.textMuted}>
                  {activeFilter.empty}
                </AppText>
              ) : filter === 'mine' ? null : (
                // Gap count per day. Not shown under "My shifts", where it
                // would describe shifts that are hidden in that view.
                <AppText
                  variant="small"
                  bold={unfilledOfDay > 0}
                  color={unfilledOfDay > 0 ? colors.amberText : colors.textMuted}
                >
                  {unfilledOfDay > 0 ? `${unfilledOfDay} unfilled` : 'All filled'}
                </AppText>
              )}
            </View>
            {dayShifts.length > 0 ? (
              <View style={styles.dayList}>
                {dayShifts.map((shift, i) => (
                  <ShiftRow
                    key={shift.id}
                    isFirst={i === 0}
                    shift={shift}
                    swapRequests={swapRequests}
                    currentUserId={currentUser.id}
                    onPress={() => onOpenShift(shift.id)}
                  />
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------
// UI-SCH-03 | REQ-SCH-07: Coordinator overview
// One summary line with the three numbers a coordinator acts on, and a
// collapsible "Needs attention" list. The list is collapsed by default
// because the timetable below already highlights unfilled shifts; it is
// a shortcut, not the main view.
// ---------------------------------------------------------------------
function CoordinatorOverview({ shifts, swapRequests, summary, onOpenShift }) {
  const [showList, setShowList] = useState(false);
  const attention = sortShifts(shifts).filter(
    (s) => freePlaces(s) > 0 || getSwapRequestsForShift(s.id, swapRequests).length > 0
  );

  return (
    <View testID="UI-SCH-03" style={styles.summary}>
      {/* UI-SCH-04 | REQ-SCH-04: unfilled shifts (coordinator version) */}
      {/* Two short lines: what needs filling, then what needs deciding. */}
      <AppText testID="UI-SCH-04">
        <AppText bold color={colors.amberText}>
          {plural(summary.unfilledShifts, 'unfilled shift')}
        </AppText>
        <AppText color={colors.textMuted}> · {plural(summary.openPlaces, 'open place')}</AppText>
      </AppText>
      <AppText>
        <AppText bold>{plural(summary.swapRequests, 'swap request')}</AppText>
        <AppText color={colors.textMuted}> · {summary.totalShifts} shifts in total</AppText>
      </AppText>

      <AppButton
        testID="UI-SCH-11-toggle"
        variant="plain"
        textAlign="left"
        label={showList ? `Hide shifts needing attention` : `Show ${attention.length} shifts needing attention`}
        onPress={() => setShowList(!showList)}
      />

      {showList
        ? attention.map((s) => {
            const swaps = getSwapRequestsForShift(s.id, swapRequests).length;
            const free = freePlaces(s);
            const problems = [free > 0 ? `○ ${free} open` : null, swaps > 0 ? '⇄ swap' : null].filter(Boolean).join(' · ');
            return (
              <Pressable
                key={s.id}
                testID={`UI-SCH-11-${s.id}`}
                accessibilityRole="button"
                accessibilityHint="Opens the shift so you can assign a volunteer"
                onPress={() => onOpenShift(s.id)}
                style={({ pressed }) => [styles.attentionRow, pressed && styles.pressed]}
              >
                <AppText variant="small" style={styles.attentionText}>
                  <AppText variant="small" bold>
                    {formatDateShort(s.date)} {s.start}
                  </AppText>{' '}
                  {getShiftType(s).label}
                </AppText>
                <AppText variant="small" bold color={colors.amberText}>
                  {problems} ›
                </AppText>
              </Pressable>
            );
          })
        : null}
    </View>
  );
}

// ---------------------------------------------------------------------
// UI-SCH-10 | REQ-SCH-08: the volunteer's own week in two lines,
// plus the week's unfilled count (UI-SCH-04). No greeting — the next
// shift is the information a volunteer opens the app for.
// ---------------------------------------------------------------------
function PersonalSummary({ shifts, currentUser, summary }) {
  const myShifts = sortShifts(shifts).filter((s) => isOnShift(s, currentUser.id));
  const next = myShifts[0];

  // Short, practical note for each profile type from the brief.
  const notes = {
    student: `Your availability this week: ${currentUser.availabilityThisWeek}.`,
    retired: 'Showing your shifts only.',
    driver: 'You book veterinary trips only. Transport details are under Cat care.',
    new: 'Evening feeding is not available to you until you finish medication training.',
  };

  return (
    <View testID="UI-SCH-10" style={styles.summary}>
      <AppText>
        <AppText color={colors.textMuted}>Next shift: </AppText>
        {next ? (
          <AppText bold>
            {formatDateShort(next.date)}, {next.start}–{next.end} · {getShiftType(next).label}
          </AppText>
        ) : (
          <AppText bold>none booked</AppText>
        )}
      </AppText>
      {notes[currentUser.role] ? (
        <AppText variant="small" color={colors.textMuted} style={styles.note}>
          {notes[currentUser.role]}
        </AppText>
      ) : null}
      {/* UI-SCH-04 | REQ-SCH-04: unfilled count, also shown to volunteers */}
      <AppText testID="UI-SCH-04" variant="small" style={styles.note}>
        <AppText variant="small" bold color={colors.amberText}>
          {plural(summary.unfilledShifts, 'shift')} still need volunteers
        </AppText>
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl },
  summary: {
    paddingHorizontal: spacing.l,
    paddingTop: spacing.s,
  },
  note: { marginTop: spacing.xs },
  attentionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: touchTarget,
    borderTopWidth: hairline,
    borderTopColor: colors.border,
    paddingVertical: spacing.xs,
  },
  attentionText: { flexShrink: 1, marginRight: spacing.s },
  pressed: { backgroundColor: colors.white },
  weekLabel: { paddingHorizontal: spacing.l, paddingTop: spacing.s, paddingBottom: spacing.xs },
  weekLabelTight: { paddingTop: 0 },
  segmented: {
    flexDirection: 'row',
    marginHorizontal: spacing.l,
    marginTop: spacing.m,
    borderWidth: 1.5,
    borderColor: colors.green,
    borderRadius: radius,
    overflow: 'hidden',
  },
  segment: { flex: 1, minHeight: touchTarget, justifyContent: 'center', paddingVertical: spacing.xs },
  segmentDivider: { borderLeftWidth: 1.5, borderLeftColor: colors.green },
  segmentSelected: { backgroundColor: colors.green },
  center: { textAlign: 'center' },
  emptyMessage: { marginHorizontal: spacing.l, marginTop: spacing.m },
  dayHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: spacing.l,
    paddingTop: spacing.l,
    paddingBottom: spacing.s,
  },
  dayTitle: { marginRight: spacing.s },
  dayList: {
    borderTopWidth: hairline,
    borderBottomWidth: hairline,
    borderColor: colors.border,
  },
});
