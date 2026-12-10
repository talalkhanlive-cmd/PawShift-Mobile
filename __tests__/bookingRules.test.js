/**
 * Unit tests for src/logic/bookingRules.js
 * Run with:  npm test
 *
 * Each test builds a small state from the real sample data, performs an
 * action and checks the result. The sample data itself is never changed
 * (we also test that, because React relies on it).
 */

import {
  shiftsOverlap,
  freePlaces,
  getShiftStatuses,
  getWeekSummary,
  checkCanBook,
  joinShift,
  cancelShift,
  requestSwap,
  withdrawSwap,
  acceptSwap,
  assignVolunteer,
  releaseVolunteer,
  reassignVolunteer,
} from '../src/logic/bookingRules';
import { initialShifts, initialSwapRequests } from '../src/data/shifts';
import { getVolunteer } from '../src/data/volunteers';
import { formatDateShort, formatDateLong } from '../src/logic/format';

const freshState = () => ({ shifts: initialShifts, swapRequests: initialSwapRequests });
const shiftById = (state, id) => state.shifts.find((s) => s.id === id);

const coordinator = getVolunteer('v-coord');
const student = getVolunteer('v-student'); // Aino
const retired = getVolunteer('v-retired'); // Eero
const driver = getVolunteer('v-driver'); // Mikko (driver only)
const newbie = getVolunteer('v-new'); // Lena (not medication trained)
const kaisa = getVolunteer('v-kaisa'); // trained, can drive
const helmi = getVolunteer('v-helmi');

describe('sample data', () => {
  test('covers all seven days and every shift type', () => {
    const days = new Set(initialShifts.map((s) => s.date));
    const types = new Set(initialShifts.map((s) => s.type));
    expect(days.size).toBe(7);
    expect([...types].sort()).toEqual(['adoption', 'evening', 'foster', 'morning', 'vet']);
  });

  test('shift ids are unique', () => {
    const ids = initialShifts.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('no shift starts over capacity and no volunteer is double-booked', () => {
    initialShifts.forEach((s) => expect(freePlaces(s)).toBeGreaterThanOrEqual(0));
    initialShifts.forEach((a) =>
      initialShifts.forEach((b) => {
        if (a.id !== b.id && shiftsOverlap(a, b)) {
          const shared = a.assignees.filter((id) => b.assignees.includes(id));
          expect(shared).toEqual([]);
        }
      })
    );
  });
});

describe('format helpers', () => {
  test('formats dates without relying on device locale', () => {
    expect(formatDateShort('2026-12-15')).toBe('Tue 15 Dec');
    expect(formatDateLong('2026-12-20')).toBe('Sunday 20 December 2026');
  });
});

describe('overlap and status helpers', () => {
  const base = { date: '2026-12-19', type: 'morning', assignees: [] };

  test('overlapping times on the same day overlap', () => {
    expect(shiftsOverlap({ ...base, start: '07:00', end: '10:00' }, { ...base, start: '09:00', end: '10:30' })).toBe(true);
  });
  test('touching times do not overlap', () => {
    expect(shiftsOverlap({ ...base, start: '07:00', end: '10:00' }, { ...base, start: '10:00', end: '11:00' })).toBe(false);
  });
  test('different days never overlap', () => {
    expect(shiftsOverlap({ ...base, start: '07:00', end: '10:00' }, { ...base, date: '2026-12-20', start: '07:00', end: '10:00' })).toBe(false);
  });

  test('statuses always include a text label', () => {
    const state = freshState();
    const statuses = getShiftStatuses(shiftById(state, 's-thu-pm'), state.swapRequests);
    expect(statuses.map((s) => s.key)).toEqual(['assigned', 'swap']);
    statuses.forEach((s) => expect(s.label.length).toBeGreaterThan(0));
    expect(getShiftStatuses(shiftById(state, 's-fri-am'), [])[0].label).toBe('OPEN · 2 places free');
  });

  test('week summary counts unfilled shifts and open places', () => {
    const summary = getWeekSummary(initialShifts, initialSwapRequests);
    // Unfilled: wed-am(1), wed-foster(1), tue-pm(1), fri-am(2), sat-am(1), sat-pm(1), sat-vet(1), sun-am(1), sun-adopt(2)
    expect(summary.unfilledShifts).toBe(9);
    expect(summary.openPlaces).toBe(11);
    expect(summary.swapRequests).toBe(2);
    expect(summary.totalShifts).toBe(19);
  });
});

describe('checkCanBook rules', () => {
  const state = freshState();

  test('prevents duplicate booking', () => {
    const r = checkCanBook(retired, shiftById(state, 's-tue-am'), state.shifts);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/already booked/);
  });

  test('prevents untrained volunteer from independent-medication shift', () => {
    const r = checkCanBook(newbie, shiftById(state, 's-tue-pm'), state.shifts);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/medication/);
  });

  test('allows untrained volunteer on a non-medication shift', () => {
    expect(checkCanBook(newbie, shiftById(state, 's-fri-am'), state.shifts).ok).toBe(true);
  });

  test('prevents driver-only profile from non-driving shift', () => {
    const r = checkCanBook(driver, shiftById(state, 's-fri-am'), state.shifts);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/only takes veterinary trips/);
  });

  test('allows driver on a veterinary trip', () => {
    expect(checkCanBook(driver, shiftById(state, 's-sat-vet'), state.shifts).ok).toBe(true);
  });

  test('prevents non-driver from a veterinary trip', () => {
    const r = checkCanBook(helmi, shiftById(state, 's-sat-vet'), state.shifts);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/drive/);
  });

  test('prevents overlapping bookings', () => {
    // Kaisa is on Saturday morning 07:00–10:00; the vet trip is 09:00–10:30.
    const r = checkCanBook(kaisa, shiftById(state, 's-sat-vet'), state.shifts);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/Overlapping/);
  });

  test('prevents booking a full shift', () => {
    const r = checkCanBook(helmi, shiftById(state, 's-mon-am'), state.shifts);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/full/);
  });

  test('coordinator is not booked as a volunteer', () => {
    expect(checkCanBook(coordinator, shiftById(state, 's-fri-am'), state.shifts).ok).toBe(false);
  });
});

describe('volunteer actions', () => {
  test('join adds the volunteer and does not mutate the original data', () => {
    const before = JSON.stringify(initialShifts);
    const r = joinShift(freshState(), 's-fri-am', student);
    expect(r.ok).toBe(true);
    expect(shiftById(r, 's-fri-am').assignees).toEqual(['v-student']);
    expect(JSON.stringify(initialShifts)).toBe(before);
  });

  test('joining twice is rejected', () => {
    const first = joinShift(freshState(), 's-fri-am', student);
    const second = joinShift(first, 's-fri-am', student);
    expect(second.ok).toBe(false);
    expect(shiftById(second, 's-fri-am').assignees).toEqual(['v-student']);
  });

  test('cancel removes the volunteer and their swap request', () => {
    const r = cancelShift(freshState(), 's-thu-pm', student);
    expect(r.ok).toBe(true);
    expect(shiftById(r, 's-thu-pm').assignees).toEqual([]);
    expect(r.swapRequests.find((s) => s.shiftId === 's-thu-pm')).toBeUndefined();
  });

  test('cannot cancel a shift you are not on', () => {
    expect(cancelShift(freshState(), 's-mon-am', student).ok).toBe(false);
  });

  test('request and withdraw a swap', () => {
    const requested = requestSwap(freshState(), 's-tue-am', retired);
    expect(requested.ok).toBe(true);
    expect(requested.swapRequests).toHaveLength(3);
    expect(requestSwap(requested, 's-tue-am', retired).ok).toBe(false); // no duplicate request

    const withdrawn = withdrawSwap(requested, 's-tue-am', retired);
    expect(withdrawn.ok).toBe(true);
    expect(withdrawn.swapRequests).toHaveLength(2);
    expect(shiftById(withdrawn, 's-tue-am').assignees).toContain('v-retired'); // still booked
  });

  test('cannot request a swap for a shift you are not on', () => {
    expect(requestSwap(freshState(), 's-mon-am', student).ok).toBe(false);
  });

  test('accept swap replaces the requester', () => {
    const r = acceptSwap(freshState(), 'swap-1', helmi); // Thu evening, Aino → Helmi
    expect(r.ok).toBe(true);
    expect(shiftById(r, 's-thu-pm').assignees).toEqual(['v-helmi']);
    expect(r.swapRequests.find((s) => s.id === 'swap-1')).toBeUndefined();
  });

  test('accept swap still applies the medication rule', () => {
    const r = acceptSwap(freshState(), 'swap-1', newbie); // Thu evening needs medication alone
    expect(r.ok).toBe(false);
    expect(shiftById(r, 's-thu-pm').assignees).toEqual(['v-student']);
  });

  test('cannot accept own swap request', () => {
    expect(acceptSwap(freshState(), 'swap-1', student).ok).toBe(false);
  });
});

describe('coordinator actions', () => {
  test('assign uses the same rules (driver-only blocked)', () => {
    expect(assignVolunteer(freshState(), 's-fri-am', driver).ok).toBe(false);
    const ok = assignVolunteer(freshState(), 's-sat-vet', driver);
    expect(ok.ok).toBe(true);
    expect(shiftById(ok, 's-sat-vet').assignees).toEqual(['v-driver']);
  });

  test('release opens the place and clears the released swap request', () => {
    const r = releaseVolunteer(freshState(), 's-sun-am', 'v-jussi');
    expect(r.ok).toBe(true);
    expect(shiftById(r, 's-sun-am').assignees).toEqual([]);
    expect(r.swapRequests.find((s) => s.id === 'swap-2')).toBeUndefined();
  });

  test('reassign swaps one volunteer for another, keeping position', () => {
    const r = reassignVolunteer(freshState(), 's-mon-am', 'v-maria', helmi);
    expect(r.ok).toBe(true);
    expect(shiftById(r, 's-mon-am').assignees).toEqual(['v-jussi', 'v-helmi']);
  });

  test('reassign on a full shift works because the old place is freed first', () => {
    // Thu evening is full (capacity 1); reassigning Aino → Helmi must succeed.
    expect(reassignVolunteer(freshState(), 's-thu-pm', 'v-student', helmi).ok).toBe(true);
  });

  test('reassign is blocked by rules for the new volunteer', () => {
    const r = reassignVolunteer(freshState(), 's-thu-pm', 'v-student', newbie);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/medication/);
  });

  test('reassign to someone already on the shift is rejected as duplicate', () => {
    const r = reassignVolunteer(freshState(), 's-mon-am', 'v-maria', getVolunteer('v-jussi'));
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/Duplicate/);
  });
});
