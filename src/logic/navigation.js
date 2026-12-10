/**
 * navigation.js
 * ------------------------------------------------------------------
 * The rule for the Android hardware "back" button (and the Android
 * back gesture, which sends the same event), as a pure function so it
 * can be unit-tested (see __tests__/navigation.test.js).
 *
 *   Shift details  → back goes to the Schedule
 *   Cat care       → back goes to the Schedule
 *   Schedule       → null = let Android handle it (leave the app;
 *                    in Expo Go this returns to Expo Go itself)
 *
 * Going back to the Schedule from both other screens matches the
 * "‹ Schedule" link on the Shift details screen, so the on-screen and
 * hardware back actions always agree.
 */

export const HOME_TAB = 'schedule';

/** Which tab should the back button open? Returns null when Android should handle it. */
export function getBackTarget(activeTab) {
  return activeTab === HOME_TAB ? null : HOME_TAB;
}
