/**
 * bookingRules.js
 * ------------------------------------------------------------------
 * ALL scheduling rules of PawShift live in this file.
 *
 * Every function here is a "pure function": it receives the current
 * data, returns a result, and never changes (mutates) its inputs.
 * That makes the rules:
 *   - easy to unit-test (see __tests__/bookingRules.test.js)
 *   - easy to reuse from any screen
 *   - safe to use with React state (React needs NEW arrays/objects to
 *     notice a change)
 *
 * The "state" passed to the action functions is an object:
 *   { shifts: [...], swapRequests: [...] }
 *
 * Every action returns:
 *   { ok: true,  message, shifts, swapRequests }   ← new state
 *   { ok: false, message, shifts, swapRequests }   ← unchanged state
 * so the screen can always show `message` and store the returned state.
 */

import { SHIFT_TYPES } from '../data/shifts';
import { getVolunteer } from '../data/volunteers';
import { formatDateShort, formatTimeRange } from './format';

// =====================================================================
// Basic helpers
// =====================================================================

/** The type definition (label, capacity, rules…) of a shift. */
export function getShiftType(shift) {
  return SHIFT_TYPES[shift.type];
}

/** '07:30' → 450 (minutes after midnight). */
export function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Two shifts overlap when they are on the same date and their time
 * ranges intersect. Shifts that only TOUCH (one ends 10:00, the next
 * starts 10:00) do NOT overlap.
 */
export function shiftsOverlap(a, b) {
  if (a.date !== b.date) return false;
  return timeToMinutes(a.start) < timeToMinutes(b.end) && timeToMinutes(b.start) < timeToMinutes(a.end);
}

/** How many more volunteers the shift needs (0 = full). */
export function freePlaces(shift) {
  return Math.max(0, getShiftType(shift).capacity - shift.assignees.length);
}

/** Is this volunteer booked on this shift? */
export function isOnShift(shift, volunteerId) {
  return shift.assignees.includes(volunteerId);
}

/** Pending swap requests for one shift. */
export function getSwapRequestsForShift(shiftId, swapRequests) {
  return swapRequests.filter((r) => r.shiftId === shiftId);
}

/** Readable one-line description, used in messages. */
export function describeShift(shift) {
  return `${getShiftType(shift).label}, ${formatDateShort(shift.date)} ${formatTimeRange(shift)}`;
}

/** Volunteer name from id (falls back to the id itself). */
function nameOf(volunteerId) {
  const v = getVolunteer(volunteerId);
  return v ? v.name : volunteerId;
}

// =====================================================================
// Status (used by the schedule and details screens)
// =====================================================================

/**
 * Returns a list of status badges for a shift. A shift can have more
 * than one, e.g. "OPEN" and "SWAP REQUESTED" at the same time.
 * Each status has a text label AND a symbol, so colour is never the
 * only signal.
 *   key: 'open' | 'assigned' | 'swap'
 */
export function getShiftStatuses(shift, swapRequests) {
  const statuses = [];
  const free = freePlaces(shift);

  if (free > 0) {
    statuses.push({
      key: 'open',
      symbol: '○',
      label: free === 1 ? 'OPEN · 1 place free' : `OPEN · ${free} places free`,
    });
  } else {
    statuses.push({ key: 'assigned', symbol: '✓', label: 'ASSIGNED · full' });
  }

  if (getSwapRequestsForShift(shift.id, swapRequests).length > 0) {
    statuses.push({ key: 'swap', symbol: '⇄', label: 'SWAP REQUESTED' });
  }
  return statuses;
}

/**
 * Summary numbers for the coordinator overview.
 *   unfilledShifts: shifts with at least one free place
 *   openPlaces:     total free places across the week
 *   swapRequests:   pending swap requests
 */
export function getWeekSummary(shifts, swapRequests) {
  const unfilled = shifts.filter((s) => freePlaces(s) > 0);
  return {
    totalShifts: shifts.length,
    unfilledShifts: unfilled.length,
    openPlaces: unfilled.reduce((sum, s) => sum + freePlaces(s), 0),
    swapRequests: swapRequests.length,
  };
}

// =====================================================================
// Eligibility — the heart of the booking rules
// =====================================================================

/**
 * Can `volunteer` be added to `shift`?
 * Used for joining, accepting swaps and coordinator assignment, so the
 * same rules apply everywhere.
 *
 * Rules are checked in a fixed order so the most useful message wins:
 *   1. coordinators are not booked onto shifts (they manage them)
 *   2. no duplicate booking (already on this shift)
 *   3. driver-only volunteers may only take veterinary trips
 *   4. vet trips need someone who can drive
 *   5. untrained volunteers may not give medication alone
 *   6. the shift must have a free place
 *   7. no overlapping booking on the same day
 *
 * @returns {{ ok: true } | { ok: false, message: string }}
 */
export function checkCanBook(volunteer, shift, allShifts) {
  const type = getShiftType(shift);
  const name = volunteer.name;

  if (volunteer.role === 'coordinator') {
    return {
      ok: false,
      message: 'Coordinators do not book shifts for themselves here. Use "Assign volunteer" in the coordinator panel.',
    };
  }

  if (isOnShift(shift, volunteer.id)) {
    return { ok: false, message: `Duplicate booking: ${name} is already booked on this shift.` };
  }

  if (volunteer.driverOnly && !type.requiresDriver) {
    return {
      ok: false,
      message: `${name} is a volunteer driver and only takes veterinary trips. This shift is "${type.label}".`,
    };
  }

  if (type.requiresDriver && !volunteer.canDrive) {
    return { ok: false, message: `Veterinary trips need a volunteer who can drive. ${name} is not registered as a driver.` };
  }

  if (type.independentMedication && !volunteer.medicationTrained) {
    return {
      ok: false,
      message: `Not allowed: on this shift one person gives medication alone. ${name} has not completed medication training yet.`,
    };
  }

  if (freePlaces(shift) === 0) {
    return { ok: false, message: 'This shift is already full. Choose an open shift or ask about a swap.' };
  }

  const clash = allShifts.find((other) => other.id !== shift.id && isOnShift(other, volunteer.id) && shiftsOverlap(other, shift));
  if (clash) {
    return {
      ok: false,
      message: `Overlapping booking: ${name} is already on "${describeShift(clash)}" at the same time.`,
    };
  }

  return { ok: true };
}

// =====================================================================
// Internal helpers for building new state
// =====================================================================

/** Return a new shifts array where one shift is replaced by `updater(shift)`. */
function updateShift(shifts, shiftId, updater) {
  return shifts.map((s) => (s.id === shiftId ? updater(s) : s));
}

/** Remove every swap request made by `volunteerId` for `shiftId`. */
function removeSwapRequestsOf(swapRequests, shiftId, volunteerId) {
  return swapRequests.filter((r) => !(r.shiftId === shiftId && r.fromVolunteerId === volunteerId));
}

/** A copy of the shift without one volunteer (used to test swaps/reassignments). */
function withoutVolunteer(shift, volunteerId) {
  return { ...shift, assignees: shift.assignees.filter((id) => id !== volunteerId) };
}

/** Build a failed result that keeps the state unchanged. */
function fail(state, message) {
  return { ok: false, message, shifts: state.shifts, swapRequests: state.swapRequests };
}

function findShift(state, shiftId) {
  return state.shifts.find((s) => s.id === shiftId);
}

// =====================================================================
// Volunteer actions
// =====================================================================

/** Volunteer joins an open shift. */
export function joinShift(state, shiftId, volunteer) {
  const shift = findShift(state, shiftId);
  if (!shift) return fail(state, 'Shift not found.');

  const check = checkCanBook(volunteer, shift, state.shifts);
  if (!check.ok) return fail(state, check.message);

  return {
    ok: true,
    message: `You have joined: ${describeShift(shift)}.`,
    shifts: updateShift(state.shifts, shiftId, (s) => ({ ...s, assignees: [...s.assignees, volunteer.id] })),
    swapRequests: state.swapRequests,
  };
}

/** Volunteer cancels their own booking. Their swap request (if any) is removed too. */
export function cancelShift(state, shiftId, volunteer) {
  const shift = findShift(state, shiftId);
  if (!shift) return fail(state, 'Shift not found.');
  if (!isOnShift(shift, volunteer.id)) return fail(state, 'You are not booked on this shift, so there is nothing to cancel.');

  return {
    ok: true,
    message: `Your booking is cancelled: ${describeShift(shift)}. The place is now shown as OPEN for others.`,
    shifts: updateShift(state.shifts, shiftId, (s) => withoutVolunteer(s, volunteer.id)),
    swapRequests: removeSwapRequestsOf(state.swapRequests, shiftId, volunteer.id),
  };
}

/** Volunteer asks someone else to take their place. They stay booked until someone accepts. */
export function requestSwap(state, shiftId, volunteer) {
  const shift = findShift(state, shiftId);
  if (!shift) return fail(state, 'Shift not found.');
  if (!isOnShift(shift, volunteer.id)) return fail(state, 'You can only request a swap for a shift you are booked on.');

  const already = state.swapRequests.some((r) => r.shiftId === shiftId && r.fromVolunteerId === volunteer.id);
  if (already) return fail(state, 'You have already requested a swap for this shift.');

  const request = { id: `swap-${shiftId}-${volunteer.id}`, shiftId, fromVolunteerId: volunteer.id };
  return {
    ok: true,
    message: 'Swap requested. You are still booked until another volunteer accepts the swap.',
    shifts: state.shifts,
    swapRequests: [...state.swapRequests, request],
  };
}

/** Volunteer withdraws their own swap request (they keep the shift). */
export function withdrawSwap(state, shiftId, volunteer) {
  const has = state.swapRequests.some((r) => r.shiftId === shiftId && r.fromVolunteerId === volunteer.id);
  if (!has) return fail(state, 'You have no swap request for this shift.');

  return {
    ok: true,
    message: 'Swap request withdrawn. You are still booked on this shift.',
    shifts: state.shifts,
    swapRequests: removeSwapRequestsOf(state.swapRequests, shiftId, volunteer.id),
  };
}

/**
 * Another volunteer accepts a swap request and takes the requester's
 * place. All normal booking rules are checked for the new volunteer.
 */
export function acceptSwap(state, swapRequestId, volunteer) {
  const request = state.swapRequests.find((r) => r.id === swapRequestId);
  if (!request) return fail(state, 'This swap request no longer exists.');
  if (request.fromVolunteerId === volunteer.id) return fail(state, 'You cannot accept your own swap request.');

  const shift = findShift(state, request.shiftId);
  if (!shift) return fail(state, 'Shift not found.');

  // Check the rules as if the requester had already left the shift.
  const check = checkCanBook(volunteer, withoutVolunteer(shift, request.fromVolunteerId), state.shifts);
  if (!check.ok) return fail(state, check.message);

  return {
    ok: true,
    message: `Swap accepted. You now have ${nameOf(request.fromVolunteerId)}'s place on ${describeShift(shift)}.`,
    shifts: updateShift(state.shifts, shift.id, (s) => ({
      ...s,
      assignees: s.assignees.map((id) => (id === request.fromVolunteerId ? volunteer.id : id)),
    })),
    swapRequests: state.swapRequests.filter((r) => r.id !== swapRequestId),
  };
}

// =====================================================================
// Coordinator actions
// =====================================================================

/** Coordinator assigns a volunteer to a free place. Same rules as joining. */
export function assignVolunteer(state, shiftId, volunteer) {
  const shift = findShift(state, shiftId);
  if (!shift) return fail(state, 'Shift not found.');

  const check = checkCanBook(volunteer, shift, state.shifts);
  if (!check.ok) return fail(state, check.message);

  return {
    ok: true,
    message: `${volunteer.name} has been assigned to ${describeShift(shift)}.`,
    shifts: updateShift(state.shifts, shiftId, (s) => ({ ...s, assignees: [...s.assignees, volunteer.id] })),
    swapRequests: state.swapRequests,
  };
}

/** Coordinator removes a volunteer from a shift (the place becomes open). */
export function releaseVolunteer(state, shiftId, volunteerId) {
  const shift = findShift(state, shiftId);
  if (!shift) return fail(state, 'Shift not found.');
  if (!isOnShift(shift, volunteerId)) return fail(state, `${nameOf(volunteerId)} is not on this shift.`);

  return {
    ok: true,
    message: `${nameOf(volunteerId)} has been released from ${describeShift(shift)}. The place is now OPEN.`,
    shifts: updateShift(state.shifts, shiftId, (s) => withoutVolunteer(s, volunteerId)),
    swapRequests: removeSwapRequestsOf(state.swapRequests, shiftId, volunteerId),
  };
}

/** Coordinator replaces one volunteer with another in a single step. */
export function reassignVolunteer(state, shiftId, fromVolunteerId, toVolunteer) {
  const shift = findShift(state, shiftId);
  if (!shift) return fail(state, 'Shift not found.');
  if (!isOnShift(shift, fromVolunteerId)) return fail(state, `${nameOf(fromVolunteerId)} is not on this shift.`);
  if (fromVolunteerId === toVolunteer.id) return fail(state, 'Choose a different volunteer to reassign the place to.');

  // Check the new volunteer as if the old one had already left.
  const check = checkCanBook(toVolunteer, withoutVolunteer(shift, fromVolunteerId), state.shifts);
  if (!check.ok) return fail(state, check.message);

  return {
    ok: true,
    message: `Reassigned: ${toVolunteer.name} now replaces ${nameOf(fromVolunteerId)} on ${describeShift(shift)}.`,
    shifts: updateShift(state.shifts, shiftId, (s) => ({
      ...s,
      assignees: s.assignees.map((id) => (id === fromVolunteerId ? toVolunteer.id : id)),
    })),
    // The old volunteer's swap request is solved by the reassignment.
    swapRequests: removeSwapRequestsOf(state.swapRequests, shiftId, fromVolunteerId),
  };
}
