/**
 * volunteers.js
 * ------------------------------------------------------------------
 * Hard-coded sample volunteers. The real shelter has about 40
 * volunteers; this prototype includes 11 so the lists stay readable.
 *
 * Fields used by the booking rules (src/logic/bookingRules.js):
 *   role              'coordinator' | 'student' | 'retired' | 'driver' | 'new' | 'regular'
 *   medicationTrained true  = may give medication alone
 *   canDrive          true  = has a driving licence / car for vet trips
 *   driverOnly        true  = only does veterinary trips (no other shifts)
 *
 * The first five entries are the five DEMO PROFILES that can be chosen
 * in the profile selector on the Weekly Schedule screen.
 */

export const volunteers = [
  // ----- Five demo profiles -------------------------------------------
  {
    id: 'v-coord',
    name: 'Sanna',
    role: 'coordinator',
    roleLabel: 'Coordinator',
    medicationTrained: true,
    canDrive: false,
    driverOnly: false,
    profileNote: 'Manages the weekly rota, assigns volunteers and fills gaps.',
  },
  {
    id: 'v-student',
    name: 'Aino',
    role: 'student',
    roleLabel: 'Student volunteer',
    medicationTrained: true,
    canDrive: false,
    driverOnly: false,
    profileNote: 'Availability changes every week because of lectures.',
    // Shown on the schedule so the student remembers this week's plan.
    availabilityThisWeek: 'Wed morning, Thu evening, Sat daytime',
  },
  {
    id: 'v-retired',
    name: 'Eero',
    role: 'retired',
    roleLabel: 'Retired volunteer',
    medicationTrained: true,
    canDrive: false,
    driverOnly: false,
    profileNote: 'Comes every Tuesday morning. Prefers large text.',
    prefersLargeText: true, // turns on "Large text" when this profile is chosen
  },
  {
    id: 'v-driver',
    name: 'Mikko',
    role: 'driver',
    roleLabel: 'Volunteer driver',
    medicationTrained: false,
    canDrive: true,
    driverOnly: true,
    profileNote: 'Only drives cats to the vet. Needs transport details.',
  },
  {
    id: 'v-new',
    name: 'Lena',
    role: 'new',
    roleLabel: 'New volunteer',
    medicationTrained: false,
    canDrive: false,
    driverOnly: false,
    profileNote: 'Still in training. Not allowed to give medication alone.',
  },

  // ----- Other volunteers (used for assignments) ----------------------
  { id: 'v-jussi', name: 'Jussi', role: 'regular', roleLabel: 'Volunteer', medicationTrained: true, canDrive: false, driverOnly: false },
  { id: 'v-maria', name: 'Maria', role: 'regular', roleLabel: 'Volunteer', medicationTrained: true, canDrive: false, driverOnly: false },
  { id: 'v-oskari', name: 'Oskari', role: 'regular', roleLabel: 'Volunteer', medicationTrained: true, canDrive: false, driverOnly: false },
  { id: 'v-helmi', name: 'Helmi', role: 'regular', roleLabel: 'Volunteer', medicationTrained: true, canDrive: false, driverOnly: false },
  { id: 'v-kaisa', name: 'Kaisa', role: 'regular', roleLabel: 'Volunteer (can drive)', medicationTrained: true, canDrive: true, driverOnly: false },
  { id: 'v-tuomas', name: 'Tuomas', role: 'new', roleLabel: 'New volunteer', medicationTrained: false, canDrive: false, driverOnly: false },
];

// IDs of the five demo profiles, in the order shown in the selector.
export const DEMO_PROFILE_IDS = ['v-coord', 'v-student', 'v-retired', 'v-driver', 'v-new'];

/** Find one volunteer by id (returns undefined if not found). */
export function getVolunteer(id) {
  return volunteers.find((v) => v.id === id);
}
