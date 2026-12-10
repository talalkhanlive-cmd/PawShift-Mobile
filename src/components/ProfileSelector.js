/**
 * ProfileSelector.js
 * ------------------------------------------------------------------
 * DEMONSTRATION ONLY: lets the tester switch between the five user
 * profiles to see how the app behaves for each. A real app would use
 * a login instead.
 *
 * Design: one thin row ("Demo profile: Sanna · Coordinator   Change").
 * It takes little space because the timetable is the important part
 * of this screen. "Change" opens a plain radio-style list; the chosen
 * profile is marked with "●" + "Selected" for screen readers, not
 * only with colour.
 *
 * UI-SCH-02 | REQ-SCH-02  Demo profile selector
 * UI-SCH-02-toggle         Open / close the list
 * UI-SCH-02-<volunteerId>  Individual profile option
 */

import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AppButton from './AppButton';
import AppText from './AppText';
import { colors, hairline, spacing, touchTarget } from '../theme';
import { DEMO_PROFILE_IDS, getVolunteer } from '../data/volunteers';

export default function ProfileSelector({ currentUserId, onSelect }) {
  const [open, setOpen] = useState(false); // is the list of profiles visible?
  const current = getVolunteer(currentUserId);

  return (
    <View testID="UI-SCH-02" style={styles.container}>
      <View style={styles.row}>
        <AppText variant="small" color={colors.textMuted} style={styles.current}>
          Demo profile:{' '}
          <AppText variant="small" bold color={colors.text}>
            {current.name} · {current.roleLabel}
          </AppText>
        </AppText>
        <AppButton
          testID="UI-SCH-02-toggle"
          variant="plain"
          label={open ? 'Close' : 'Change'}
          accessibilityHint="Demo only. Switches which volunteer is using the app."
          onPress={() => setOpen(!open)}
        />
      </View>

      {open ? (
        <View accessibilityRole="radiogroup">
          {DEMO_PROFILE_IDS.map((id) => {
            const v = getVolunteer(id);
            const selected = id === currentUserId;
            return (
              <Pressable
                key={id}
                testID={`UI-SCH-02-${id}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${v.name}, ${v.roleLabel}`}
                onPress={() => {
                  onSelect(id);
                  setOpen(false);
                }}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <AppText color={selected ? colors.green : colors.textMuted} style={styles.radio}>
                  {selected ? '●' : '○'}
                </AppText>
                <AppText bold={selected} style={styles.optionText}>
                  {v.name} <AppText color={colors.textMuted}>· {v.roleLabel}</AppText>
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderBottomWidth: hairline,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.l,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  current: { flexShrink: 1, marginRight: spacing.s },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget,
    borderTopWidth: hairline,
    borderTopColor: colors.border,
  },
  radio: { width: 28 },
  optionText: { flexShrink: 1 },
  pressed: { backgroundColor: colors.background },
});
