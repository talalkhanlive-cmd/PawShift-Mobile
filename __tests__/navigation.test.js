/**
 * Unit tests for the Android back-button rule (src/logic/navigation.js).
 * Run with:  npm test
 */

import { getBackTarget, HOME_TAB } from '../src/logic/navigation';
import { TABS } from '../src/components/TabBar';

describe('Android back button', () => {
  test('from Shift details, back goes to the Schedule', () => {
    expect(getBackTarget('details')).toBe('schedule');
  });

  test('from Cat care, back goes to the Schedule', () => {
    expect(getBackTarget('cats')).toBe('schedule');
  });

  test('on the Schedule, Android handles back (app is left)', () => {
    expect(getBackTarget('schedule')).toBeNull();
  });

  test('every tab has a defined back behaviour and the home tab exists', () => {
    expect(TABS.map((t) => t.key)).toContain(HOME_TAB);
    TABS.forEach((t) => {
      const target = getBackTarget(t.key);
      expect(target === null || TABS.some((x) => x.key === target)).toBe(true);
    });
  });
});
