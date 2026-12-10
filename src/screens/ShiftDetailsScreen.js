/**
 * ShiftDetailsScreen.js — SCREEN 2: Shift Details and Management
 * ------------------------------------------------------------------
 * Shows one shift and lets the current user act on it:
 *   Volunteers:  join · cancel · request swap · withdraw swap · accept swap
 *   Coordinator: assign · reassign · release
 *
 * LAYOUT (one continuous white page, sections separated by thin lines
 * instead of separate cards):
 *   ‹ Schedule
 *   Shift name, date, TIME, place, status line
 *   [message after an action]
 *   [restriction notice — only for medication / driver shifts]
 *   Your actions (volunteers)  — placed high so they are easy to reach
 *   Volunteers (+ coordinator controls inside the same list)
 *   Responsibilities
 *   Transport (vet trips only)
 *
 * HOW ACTIONS WORK
 *   1. A button calls `run(actionFunction, ...args)`.
 *   2. `run` calls the pure rule function from bookingRules.js with the
 *      current state. The rule function decides if the action is
 *      allowed and returns { ok, message, shifts, swapRequests }.
 *   3. If ok → we pass the new state to App.js (onStateChange).
 *   4. In both cases the message is shown near the top of the screen
 *      ("Done" or "Not possible").
 * The screen therefore contains NO booking rules itself.
 *
 * App.js gives this screen a `key` made of the shift id + user id, so
 * React creates a fresh screen (empty message, closed picker) whenever
 * the shift or the demo user changes.
 *
 * UI IDs on this screen:
 *   UI-DET-00 | REQ-DET-01  "No shift selected" message
 *   UI-DET-01 | REQ-DET-01  Shift summary (type, date, time, place)
 *   UI-DET-02 | REQ-SCH-03  Status line
 *   UI-DET-03 | REQ-DET-15  Confirmation / error message
 *   UI-DET-04 | REQ-DET-12/13/14  Booking restriction (only when relevant)
 *   UI-DET-05 | REQ-DET-01  Responsibilities
 *   UI-DET-06 | REQ-DET-01  Volunteers on this shift
 *   UI-DET-07 | REQ-DET-02..06  "Your actions" section
 *   UI-DET-08 | REQ-DET-03  Cancel my booking
 *   UI-DET-09 | REQ-DET-04  Request swap
 *   UI-DET-10 | REQ-DET-05  Withdraw swap
 *   UI-DET-11 | REQ-DET-02  Join this shift
 *   UI-DET-12-<swapId> | REQ-DET-06  Accept swap
 *   UI-DET-13 | REQ-DET-07..09  Coordinator controls
 *   UI-DET-14-<volId> | REQ-DET-08  Reassign
 *   UI-DET-15-<volId> | REQ-DET-09  Release
 *   UI-DET-16 | REQ-DET-07  Assign volunteer
 *   UI-DET-17 | REQ-DET-07/08  Volunteer picker (+ UI-DET-17-<volId>)
 *   UI-DET-18 | REQ-DET-07/08  Close picker
 *   UI-DET-19 | REQ-CAT-04  Transport info / link to Cat care
 *   UI-DET-20 | REQ-NAV-01  Back to schedule
 */

import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import InfoRow from '../components/InfoRow';
import MessageBanner from '../components/MessageBanner';
import ShiftStatusText from '../components/ShiftStatusText';
import { colors, hairline, spacing, touchTarget } from '../theme';
import { volunteers, getVolunteer } from '../data/volunteers';
import { getCat, clinics } from '../data/cats';
import { formatDateLong, formatTimeRange } from '../logic/format';
import {
  acceptSwap,
  assignVolunteer,
  cancelShift,
  checkCanBook,
  freePlaces,
  getShiftType,
  getSwapRequestsForShift,
  isOnShift,
  joinShift,
  reassignVolunteer,
  releaseVolunteer,
  requestSwap,
  withdrawSwap,
} from '../logic/bookingRules';
import { getPickerCandidates } from '../logic/pickerCandidates';

export default function ShiftDetailsScreen({ shiftId, state, currentUser, onStateChange, onGoToTab }) {
  // Local UI state (only this screen needs it):
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
  const [picker, setPicker] = useState(null); // null | { mode: 'assign' } | { mode: 'reassign', fromId }
  const scrollRef = useRef(null);

  const shift = state.shifts.find((s) => s.id === shiftId);

  // UI-DET-00: nothing selected yet
  if (!shift) {
    return (
      <ScrollView contentContainerStyle={styles.emptyContent}>
        <View testID="UI-DET-00">
          <AppText style={styles.emptyText}>No shift selected. Choose a shift in the weekly schedule to see its details.</AppText>
          <AppButton label="Open the schedule" onPress={() => onGoToTab('schedule')} />
        </View>
      </ScrollView>
    );
  }

  const type = getShiftType(shift);
  const swaps = getSwapRequestsForShift(shift.id, state.swapRequests);
  const isCoordinator = currentUser.role === 'coordinator';
  const mine = isOnShift(shift, currentUser.id);
  const free = freePlaces(shift);

  /**
   * Run one booking action and show its result.
   * `action` is a function from bookingRules.js; `args` are its extra arguments.
   */
  function run(action, ...args) {
    const result = action(state, ...args);
    setMessage({ type: result.ok ? 'success' : 'error', text: result.message });
    if (result.ok) {
      onStateChange({ shifts: result.shifts, swapRequests: result.swapRequests });
      setPicker(null);
    }
    // Scroll up so the message (near the top) is visible.
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  /** Called when the coordinator picks a volunteer in the picker. */
  function onPickVolunteer(volunteer) {
    if (picker.mode === 'assign') run(assignVolunteer, shift.id, volunteer);
    else run(reassignVolunteer, shift.id, picker.fromId, volunteer);
  }

  return (
    <ScrollView ref={scrollRef} style={styles.page} contentContainerStyle={styles.content}>
      {/* UI-DET-20 | REQ-NAV-01: back link at the top, where users expect it */}
      <AppButton
        testID="UI-DET-20"
        variant="plain"
        textAlign="left"
        label="‹ Schedule"
        onPress={() => onGoToTab('schedule')}
        style={styles.back}
      />

      {/* UI-DET-01 | REQ-DET-01: shift summary. The time is the largest
          element because it is what volunteers check most often. */}
      <View testID="UI-DET-01" style={styles.summary}>
        <AppText variant="heading" bold accessibilityRole="header">
          {type.label}
        </AppText>
        <AppText style={styles.gapTop}>{formatDateLong(shift.date)}</AppText>
        <AppText variant="title" bold color={colors.green}>
          {formatTimeRange(shift)}
        </AppText>
        <AppText variant="small" color={colors.textMuted}>
          {type.location}
        </AppText>
        {/* UI-DET-02 | REQ-SCH-03: status in words + symbols */}
        <View style={styles.gapTop}>
          <ShiftStatusText
            testID="UI-DET-02"
            variant="body"
            shift={shift}
            swapRequests={state.swapRequests}
            currentUserId={currentUser.id}
          />
        </View>
      </View>

      {/* UI-DET-03 | REQ-DET-15: confirmation or error message */}
      {message ? (
        <MessageBanner testID="UI-DET-03" type={message.type} text={message.text} style={styles.message} />
      ) : null}

      {/* UI-DET-04 | REQ-DET-12/13/14: shown ONLY when a restriction applies */}
      <Restrictions type={type} currentUser={currentUser} />

      {/* UI-DET-07: volunteer actions (the coordinator uses the controls in the volunteer list instead) */}
      {!isCoordinator ? (
        <VolunteerActions shift={shift} swaps={swaps} mine={mine} free={free} currentUser={currentUser} run={run} />
      ) : null}

      {/* UI-DET-06 | REQ-DET-01: volunteers on the shift.
          For the coordinator the same list carries the management buttons
          (UI-DET-13), so each action sits next to the person it affects. */}
      <Section
        title={`Volunteers · ${shift.assignees.length} of ${type.capacity} ${type.capacity === 1 ? 'place' : 'places'} filled`}
        testID="UI-DET-06"
      >
        <View testID={isCoordinator ? 'UI-DET-13' : undefined}>
          {isCoordinator && swaps.length > 0 ? (
            <AppText variant="small" color={colors.amberText} bold style={styles.gapBottom}>
              To fill a swap request, use Reassign on that person.
            </AppText>
          ) : null}

          {shift.assignees.map((id, i) => {
            const v = getVolunteer(id);
            const swapping = swaps.some((r) => r.fromVolunteerId === id);
            return (
              <View key={id} style={[styles.personRow, i > 0 && styles.divider]}>
                <View style={styles.personText}>
                  <AppText bold>
                    {v?.name ?? id}
                    {id === currentUser.id ? ' (you)' : ''}
                  </AppText>
                  <AppText variant="small" color={colors.textMuted}>
                    {v?.roleLabel}
                    {swapping ? '  ·  ⇄ asked for a swap' : ''}
                  </AppText>
                </View>
                {isCoordinator ? (
                  <View style={styles.personButtons}>
                    <AppButton
                      testID={`UI-DET-14-${id}`}
                      label="Reassign"
                      variant="secondary"
                      onPress={() => setPicker({ mode: 'reassign', fromId: id })}
                      style={styles.smallButton}
                    />
                    <AppButton
                      testID={`UI-DET-15-${id}`}
                      label="Release"
                      variant="danger"
                      onPress={() => run(releaseVolunteer, shift.id, id)}
                      style={styles.smallButton}
                    />
                  </View>
                ) : null}
              </View>
            );
          })}

          {/* Open places are listed as rows too, so gaps are visible in the list */}
          {Array.from({ length: free }).map((_, i) => (
            <View
              key={`free-${i}`}
              style={[styles.personRow, styles.openRow, (shift.assignees.length > 0 || i > 0) && styles.divider]}
            >
              <AppText bold color={colors.amberText}>
                ○ Open place
              </AppText>
            </View>
          ))}

          {isCoordinator && free > 0 ? (
            <AppButton
              testID="UI-DET-16"
              label="Assign volunteer to open place"
              onPress={() => setPicker({ mode: 'assign' })}
              style={styles.gapTop}
            />
          ) : null}

          {isCoordinator && picker ? (
            <VolunteerPicker
              shift={shift}
              allShifts={state.shifts}
              picker={picker}
              onPick={onPickVolunteer}
              onClose={() => setPicker(null)}
            />
          ) : null}
        </View>
      </Section>

      {/* UI-DET-05 | REQ-DET-01: responsibilities */}
      <Section title="Responsibilities" testID="UI-DET-05">
        {type.responsibilities.map((r) => (
          <View key={r} style={styles.bulletRow}>
            <AppText style={styles.bullet}>•</AppText>
            <AppText style={styles.flex}>{r}</AppText>
          </View>
        ))}
        {shift.type === 'foster' && shift.catId ? (
          <AppText bold style={styles.gapTop}>
            Cats: {getCat(shift.catId)?.name}
          </AppText>
        ) : null}
      </Section>

      {shift.type === 'vet' ? <TransportInfo shift={shift} onGoToTab={onGoToTab} /> : null}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------
// A titled section separated from the previous one by a thin line.
// ---------------------------------------------------------------------
function Section({ title, testID, children }) {
  return (
    <View testID={testID} style={styles.section}>
      <AppText bold color={colors.green} accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

// ---------------------------------------------------------------------
// UI-DET-04 | REQ-DET-12/13/14: booking restriction notice.
// Only rendered for shifts that HAVE a restriction, or when the current
// user is a driver looking at a non-driving shift. An ordinary morning
// shift shows nothing here — less to read.
// ---------------------------------------------------------------------
function Restrictions({ type, currentUser }) {
  const lines = [];
  if (type.independentMedication) {
    lines.push({
      title: 'Medication given alone',
      text: 'Only volunteers with medication training can book this shift.',
      personal: !currentUser.medicationTrained && currentUser.role !== 'coordinator'
        ? 'You have not completed medication training yet.'
        : null,
    });
  }
  if (type.requiresDriver) {
    lines.push({
      title: 'Driver needed',
      text: 'Only volunteers who can drive can book this trip.',
      personal: !currentUser.canDrive && currentUser.role !== 'coordinator' ? 'You are not registered as a driver.' : null,
    });
  }
  if (!type.requiresDriver && currentUser.driverOnly) {
    lines.push({ title: 'Not a driving shift', text: 'As a volunteer driver you book veterinary trips only.', personal: null });
  }
  if (lines.length === 0) return null;

  return (
    <View testID="UI-DET-04" style={styles.restriction}>
      {lines.map((l) => (
        <View key={l.title} style={styles.restrictionItem}>
          <AppText bold color={colors.amberText}>
            {l.title}
          </AppText>
          <AppText>{l.text}</AppText>
          {l.personal ? <AppText bold>{l.personal}</AppText> : null}
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------
// UI-DET-07 | REQ-DET-02..06: the volunteer's own actions.
// The three kinds of action look different on purpose:
//   booking      → filled green button   (Join)
//   swap         → green outline button  (Ask for / withdraw / take a swap)
//   cancellation → red outline button, separated by a line and explained
// ---------------------------------------------------------------------
function VolunteerActions({ shift, swaps, mine, free, currentUser, run }) {
  const myPendingSwap = swaps.find((r) => r.fromVolunteerId === currentUser.id);
  const othersSwaps = swaps.filter((r) => r.fromVolunteerId !== currentUser.id);

  return (
    <Section title="Your actions" testID="UI-DET-07">
      {!mine && free > 0 ? (
        // UI-DET-11 | REQ-DET-02: Join. The rules (duplicate, overlap,
        // medication, driver) are checked when pressed; if a rule blocks
        // the booking, the reason appears in the message near the top.
        <AppButton testID="UI-DET-11" label="Join this shift" onPress={() => run(joinShift, shift.id, currentUser)} />
      ) : null}
      {!mine && free === 0 && othersSwaps.length === 0 ? (
        <AppText color={colors.textMuted}>This shift is full.</AppText>
      ) : null}

      {/* UI-DET-12-<swapId> | REQ-DET-06: take someone else's place */}
      {!mine &&
        othersSwaps.map((r) => {
          const name = getVolunteer(r.fromVolunteerId)?.name;
          return (
            <View key={r.id} style={styles.gapTop}>
              <AppText variant="small" color={colors.textMuted} style={styles.gapBottom}>
                {name} has asked someone to take their place.
              </AppText>
              <AppButton
                testID={`UI-DET-12-${r.id}`}
                label={`Take ${name}'s place (swap)`}
                variant="secondary"
                onPress={() => run(acceptSwap, r.id, currentUser)}
              />
            </View>
          );
        })}

      {mine ? (
        <>
          {/* Swap: UI-DET-09 | REQ-DET-04 and UI-DET-10 | REQ-DET-05 */}
          <AppText variant="small" color={colors.textMuted} style={styles.gapBottom}>
            {myPendingSwap
              ? 'You asked for a swap. You stay booked until someone takes your place.'
              : 'Can’t make it? Ask another volunteer to take your place. You stay booked until someone does.'}
          </AppText>
          {myPendingSwap ? (
            <AppButton
              testID="UI-DET-10"
              label="Withdraw swap request"
              variant="secondary"
              onPress={() => run(withdrawSwap, shift.id, currentUser)}
            />
          ) : (
            <AppButton
              testID="UI-DET-09"
              label="Ask for a swap"
              variant="secondary"
              onPress={() => run(requestSwap, shift.id, currentUser)}
            />
          )}

          {/* Cancellation: UI-DET-08 | REQ-DET-03 — set apart below a line */}
          <View style={styles.cancelBlock}>
            <AppText variant="small" color={colors.textMuted} style={styles.gapBottom}>
              Cancelling removes you now and shows your place as open.
            </AppText>
            <AppButton
              testID="UI-DET-08"
              label="Cancel my booking"
              variant="danger"
              onPress={() => run(cancelShift, shift.id, currentUser)}
            />
          </View>
        </>
      ) : null}
    </Section>
  );
}

// ---------------------------------------------------------------------
// UI-DET-19 | REQ-CAT-04: short transport info for vet trips
// ---------------------------------------------------------------------
function TransportInfo({ shift, onGoToTab }) {
  const cat = getCat(shift.catId);
  const clinic = clinics[shift.clinicId];
  return (
    <Section title="Transport (demonstration data)" testID="UI-DET-19">
      <InfoRow label="Cat" value={cat?.name} bold />
      <InfoRow label="Carrier" value={`No. ${shift.carrierNumber}`} bold />
      <InfoRow label="Reason" value={shift.reason} />
      <InfoRow label="Clinic (demo)" value={clinic?.name} />
      <AppButton
        variant="plain"
        textAlign="left"
        label="Address and pick-up details in Cat care ›"
        onPress={() => onGoToTab('cats')}
      />
    </Section>
  );
}

// ---------------------------------------------------------------------
// UI-DET-17 | REQ-DET-07/08: list of volunteers for assign / reassign.
// A plain list: each row says in words whether the rules allow that
// volunteer, which helps the coordinator choose. Tapping a blocked
// volunteer still shows the exact reason in the message.
// ---------------------------------------------------------------------
function VolunteerPicker({ shift, allShifts, picker, onPick, onClose }) {
  // For reassignment, check the rules as if the old volunteer had left.
  const shiftForCheck =
    picker.mode === 'reassign' ? { ...shift, assignees: shift.assignees.filter((id) => id !== picker.fromId) } : shift;
  const title =
    picker.mode === 'assign' ? 'Choose a volunteer to assign' : `Choose who replaces ${getVolunteer(picker.fromId)?.name}`;

  return (
    <View style={styles.picker} testID="UI-DET-17">
      <AppText bold accessibilityRole="header" style={styles.gapBottom}>
        {title}
      </AppText>
      {getPickerCandidates(volunteers, picker).map((v) => {
        const check = checkCanBook(v, shiftForCheck, allShifts);
        return (
          <Pressable
            key={v.id}
            testID={`UI-DET-17-${v.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${v.name}, ${v.roleLabel}, ${check.ok ? 'can take this shift' : 'not eligible'}`}
            accessibilityHint={check.ok ? undefined : 'Tap to see why'}
            onPress={() => onPick(v)}
            style={({ pressed }) => [styles.pickerRow, pressed && styles.pressed]}
          >
            <AppText style={styles.flex}>
              <AppText bold>{v.name}</AppText>
              <AppText variant="small" color={colors.textMuted}>
                {'  '}
                {v.roleLabel}
              </AppText>
            </AppText>
            <AppText variant="small" bold={check.ok} color={check.ok ? colors.green : colors.textMuted}>
              {check.ok ? '✓ Can take' : '✕ Not eligible'}
            </AppText>
          </Pressable>
        );
      })}
      <AppButton testID="UI-DET-18" label="Close list" variant="plain" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.white },
  content: { paddingBottom: spacing.xl },
  emptyContent: { padding: spacing.l },
  emptyText: { marginBottom: spacing.m },
  back: { alignSelf: 'flex-start', marginLeft: spacing.s },
  summary: { paddingHorizontal: spacing.l, paddingBottom: spacing.m },
  message: { marginHorizontal: spacing.l, marginBottom: spacing.m },
  section: {
    borderTopWidth: hairline,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  sectionTitle: { marginBottom: spacing.s },
  restriction: {
    marginHorizontal: spacing.l,
    marginBottom: spacing.m,
    borderLeftWidth: 4,
    borderLeftColor: colors.amber,
    backgroundColor: colors.amberTint,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  restrictionItem: { paddingVertical: 2 },
  gapTop: { marginTop: spacing.s },
  gapBottom: { marginBottom: spacing.s },
  cancelBlock: {
    marginTop: spacing.l,
    paddingTop: spacing.m,
    borderTopWidth: hairline,
    borderTopColor: colors.border,
  },
  personRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.s,
    minHeight: touchTarget,
  },
  openRow: { backgroundColor: colors.amberTint, paddingHorizontal: spacing.s },
  divider: { borderTopWidth: hairline, borderTopColor: colors.border },
  personText: { flexGrow: 1, flexShrink: 1, marginRight: spacing.s },
  personButtons: { flexDirection: 'row', gap: spacing.s, marginTop: spacing.xs },
  smallButton: { paddingHorizontal: spacing.m },
  bulletRow: { flexDirection: 'row', paddingVertical: 2 },
  bullet: { width: 18, color: colors.textMuted },
  flex: { flex: 1 },
  picker: {
    marginTop: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 2,
    borderTopColor: colors.green,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget,
    paddingVertical: spacing.xs,
    borderBottomWidth: hairline,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.background },
});
