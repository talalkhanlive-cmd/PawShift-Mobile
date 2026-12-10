/**
 * CatCareScreen.js — SCREEN 3: Cat Care and Veterinary Information
 * ------------------------------------------------------------------
 * Designed as a practical REFERENCE, like the care sheet on a shelter
 * fridge, not as a feed of cards:
 *
 *   CATS                       ← small section label
 *   [Demonstration data notice]
 *   Miro                       ← name first (what people look up)
 *   ▌Handling warning          ← warnings next, so they are not missed
 *   ▌Bites when picked up.        (facts from the project brief)
 *   Demo details: Grey tabby…  ← invented details, labelled as demo
 *   ───────────────
 *   VETERINARY TRIPS
 *   Thu 17 Dec · 10:30–12:00
 *   Viiru · Carrier 3
 *   Pick-up / Clinic / Address / Phone / Driver   ← aligned label-value rows
 *
 * Every entry follows the same order, so a volunteer always knows
 * where to look. Warning types are named in WORDS ("Handling warning",
 * "Medication"), and the coloured left bar is only an extra hint.
 *
 * Vet trips are built from the vet-trip SHIFTS, so if a driver joins a
 * trip on Screen 2 it updates here too. For the volunteer driver, trips
 * are shown FIRST because transport details are what drivers need.
 *
 * UI IDs on this screen:
 *   UI-CAT-01 | REQ-CAT-05  "Demonstration data" notice (vet trips)
 *   UI-CAT-02 | REQ-CAT-04  Vet trips section
 *   UI-CAT-02-<shiftId> | REQ-CAT-04  One vet trip
 *   UI-CAT-03 | REQ-CAT-01  Cat care notes section
 *   UI-CAT-04-<catId> | REQ-CAT-01  One cat entry
 *   UI-CAT-05-<catId>-<n> | REQ-CAT-02 / REQ-CAT-03  Cat warning (Miro / Pätkä)
 *   UI-CAT-06-<shiftId> | REQ-NAV-01  "Open trip" button
 *   UI-CAT-07 | REQ-CAT-05  "Demonstration data" notice (cats)
 *   UI-CAT-08-<catId> | REQ-CAT-05  Invented details of one cat, labelled "Demo details"
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import InfoRow from '../components/InfoRow';
import MessageBanner from '../components/MessageBanner';
import { colors, hairline, spacing } from '../theme';
import { cats, clinics, getCat, SHELTER_PICKUP } from '../data/cats';
import { getVolunteer } from '../data/volunteers';
import { formatDateShort, formatTimeRange } from '../logic/format';
import { isOnShift, timeToMinutes } from '../logic/bookingRules';

// How each warning type is named and marked (words first, colour second).
const ALERT_TYPES = {
  caution: { label: 'Handling warning', bar: colors.amber, labelColor: colors.amberText },
  medicine: { label: 'Medication', bar: colors.green, labelColor: colors.green },
};

export default function CatCareScreen({ shifts, currentUser, onOpenShift }) {
  const vetTrips = shifts
    .filter((s) => s.type === 'vet')
    .sort((a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.start) - timeToMinutes(b.start));

  const tripsSection = <VetTrips key="trips" trips={vetTrips} currentUser={currentUser} onOpenShift={onOpenShift} />;
  const catsSection = <CatNotes key="cats" />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {currentUser.role === 'driver' ? [tripsSection, catsSection] : [catsSection, tripsSection]}
    </ScrollView>
  );
}

/** Small uppercase label above a group, as in native settings lists. */
function GroupLabel({ children }) {
  return (
    <AppText variant="small" bold color={colors.textMuted} accessibilityRole="header" style={styles.groupLabel}>
      {children}
    </AppText>
  );
}

// ---------------------------------------------------------------------
// UI-CAT-03 | REQ-CAT-01..03: cat care notes
// ---------------------------------------------------------------------
function CatNotes() {
  return (
    <View testID="UI-CAT-03">
      <GroupLabel>CATS · {cats.length}</GroupLabel>

      {/* UI-CAT-07 | REQ-CAT-05: says exactly which facts are real (from the
          project brief) and which are invented for the prototype. */}
      <MessageBanner
        testID="UI-CAT-07"
        type="warning"
        title="Demonstration data"
        text="Only Miro's handling warning and Pätkä's medicine time come from the project brief. Other cats and all “Demo details” are invented for this prototype."
      />

      <View style={styles.group}>
        {cats.map((cat, index) => (
          <View key={cat.id} testID={`UI-CAT-04-${cat.id}`} style={[styles.entry, index > 0 && styles.divider]}>
            <AppText variant="heading" bold accessibilityRole="header">
              {cat.name}
            </AppText>
            {/* UI-CAT-05 | REQ-CAT-02 / REQ-CAT-03: warnings before notes */}
            {cat.alerts.map((alert, i) => {
              const a = ALERT_TYPES[alert.type];
              return (
                <View
                  key={i}
                  testID={`UI-CAT-05-${cat.id}-${i}`}
                  style={[styles.alert, { borderLeftColor: a.bar }]}
                  accessible
                  accessibilityLabel={`${a.label}: ${alert.text}`}
                >
                  <AppText variant="small" bold color={a.labelColor}>
                    {a.label}
                  </AppText>
                  <AppText bold>{alert.text}</AppText>
                </View>
              );
            })}

            {/* UI-CAT-08 | REQ-CAT-05: invented details, labelled in words */}
            <AppText testID={`UI-CAT-08-${cat.id}`} style={styles.notes}>
              <AppText variant="small" bold color={colors.textMuted}>
                Demo details:{' '}
              </AppText>
              <AppText color={colors.textMuted}>{cat.demoDetails}</AppText>
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------
// UI-CAT-02 | REQ-CAT-04: veterinary trips
// ---------------------------------------------------------------------
function VetTrips({ trips, currentUser, onOpenShift }) {
  return (
    <View testID="UI-CAT-02">
      <GroupLabel>VETERINARY TRIPS · {trips.length}</GroupLabel>

      {/* UI-CAT-01 | REQ-CAT-05: placed directly above the invented data it describes */}
      <MessageBanner
        testID="UI-CAT-01"
        type="warning"
        title="Demonstration data"
        text="All trip details below are invented for this prototype: dates, cats, carriers, reasons, pick-up, clinics, addresses and phone numbers. They are not real clinics."
      />

      <View style={styles.group}>
        {trips.map((trip, index) => {
          const cat = getCat(trip.catId);
          const clinic = clinics[trip.clinicId];
          const driver = trip.assignees.length > 0 ? getVolunteer(trip.assignees[0]) : null;
          const mine = isOnShift(trip, currentUser.id);
          return (
            <View key={trip.id} testID={`UI-CAT-02-${trip.id}`} style={[styles.entry, index > 0 && styles.divider]}>
              {/* When and what: the two facts a driver needs first */}
              <AppText bold color={colors.green}>
                {formatDateShort(trip.date)} · {formatTimeRange(trip)}
                {mine ? '  ·  Your trip' : ''}
              </AppText>
              <AppText variant="heading" bold style={styles.tripTitle}>
                {cat?.name} · Carrier {trip.carrierNumber}
              </AppText>

              <InfoRow label="Reason" value={trip.reason} />
              <InfoRow label="Pick-up" value={SHELTER_PICKUP} />
              <InfoRow label="Clinic (demo)" value={clinic?.name} />
              <InfoRow label="Address (demo)" value={clinic?.address} />
              <InfoRow label="Phone (demo)" value={clinic?.phone} />
              <InfoRow
                label="Driver"
                value={driver ? driver.name : '○ No driver yet'}
                valueColor={driver ? colors.text : colors.amberText}
                bold
              />

              <AppButton
                testID={`UI-CAT-06-${trip.id}`}
                label={driver ? 'Open trip' : 'Open trip to book or assign'}
                variant="secondary"
                onPress={() => onOpenShift(trip.id)}
                style={styles.tripButton}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl },
  groupLabel: {
    letterSpacing: 0.5,
    paddingHorizontal: spacing.l,
    paddingTop: spacing.l,
    paddingBottom: spacing.s,
  },
  // A white group with thin lines above and below, full screen width.
  group: {
    backgroundColor: colors.white,
    borderTopWidth: hairline,
    borderBottomWidth: hairline,
    borderColor: colors.border,
  },
  entry: { paddingHorizontal: spacing.l, paddingVertical: spacing.m },
  divider: { borderTopWidth: hairline, borderTopColor: colors.border },
  alert: {
    borderLeftWidth: 4,
    paddingLeft: spacing.m,
    paddingVertical: 2,
    marginTop: spacing.s,
  },
  notes: { marginTop: spacing.s },
  tripTitle: { marginBottom: spacing.xs },
  tripButton: { marginTop: spacing.s, alignSelf: 'flex-start' },
});
