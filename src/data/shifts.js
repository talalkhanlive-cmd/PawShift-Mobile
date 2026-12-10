/**
 * shifts.js
 * ------------------------------------------------------------------
 * Shift TYPES (what a kind of shift involves) and the hard-coded
 * sample WEEK of shifts (Mon 14 – Sun 20 December 2026).
 *
 * This array is only the STARTING state. App.js copies it into React
 * state; every join / cancel / assign then creates a new array. When
 * the app is reloaded, the data resets to what is written here.
 */

// ---------------------------------------------------------------------
// Shift types
//   capacity              how many volunteers the shift needs
//   requiresDriver        only volunteers with canDrive may book
//   independentMedication the volunteer gives medication ALONE, so
//                         only medicationTrained volunteers may book
// ---------------------------------------------------------------------
export const SHIFT_TYPES = {
  morning: {
    label: 'Morning feeding & cleaning',
    symbol: '☀',
    capacity: 2,
    requiresDriver: false,
    independentMedication: false,
    location: 'Shelter, all cat rooms',
    responsibilities: [
      'Feed all cats (check the feeding board for special diets)',
      'Clean and refill litter boxes',
      'Wash food bowls and wipe the floors',
      'Write anything unusual in the paper log',
    ],
  },
  evening: {
    label: 'Evening feeding',
    symbol: '☾',
    capacity: 1,
    requiresDriver: false,
    independentMedication: true, // one person on duty gives Pätkä's 18:00 medicine
    location: 'Shelter, all cat rooms',
    responsibilities: [
      'Feed all cats',
      "Give Pätkä's medicine at 18:00 (alone — trained volunteers only)",
      'Quick litter check and lock up',
    ],
  },
  adoption: {
    label: 'Weekend adoption visits',
    symbol: '♥',
    capacity: 2,
    requiresDriver: false,
    independentMedication: false,
    location: 'Shelter, visitor room',
    responsibilities: [
      'Welcome visiting families',
      'Introduce cats and answer questions',
      'Fill in the visitor form for interested adopters',
    ],
  },
  vet: {
    label: 'Veterinary trip (car)',
    symbol: '🚗',
    capacity: 1,
    requiresDriver: true,
    independentMedication: false,
    location: 'Shelter → clinic → shelter',
    responsibilities: [
      'Collect the cat in its numbered carrier',
      'Drive to the clinic and stay with the cat',
      "Bring back the vet's notes and give them to the coordinator",
    ],
  },
  foster: {
    label: 'Kitten fostering at home (handover)',
    symbol: '⌂',
    capacity: 1,
    requiresDriver: false,
    independentMedication: false,
    location: 'Shelter reception, then your home',
    responsibilities: [
      'Collect the kittens and the foster kit (Box F)',
      'Care for the kittens at home for one week',
      'Send a short daily update to the coordinator',
    ],
  },
};

// Days of the sample week, in display order.
export const WEEK_DAYS = [
  '2026-12-14', // Monday
  '2026-12-15', // Tuesday
  '2026-12-16', // Wednesday
  '2026-12-17', // Thursday
  '2026-12-18', // Friday
  '2026-12-19', // Saturday
  '2026-12-20', // Sunday
];

// Small helpers to keep the shift list short and readable.
const morning = (id, date, assignees) => ({ id, type: 'morning', date, start: '07:00', end: '10:00', assignees });
const evening = (id, date, assignees) => ({ id, type: 'evening', date, start: '17:00', end: '19:00', assignees });
const adoption = (id, date, assignees) => ({ id, type: 'adoption', date, start: '12:00', end: '15:00', assignees });

// ---------------------------------------------------------------------
// The sample week. `assignees` holds volunteer ids (see volunteers.js).
// Fewer assignees than the type's capacity = the shift has open places.
// ---------------------------------------------------------------------
export const initialShifts = [
  // Monday
  morning('s-mon-am', '2026-12-14', ['v-jussi', 'v-maria']),
  evening('s-mon-pm', '2026-12-14', ['v-helmi']),

  // Tuesday — Eero (retired) always does Tuesday morning
  morning('s-tue-am', '2026-12-15', ['v-retired', 'v-oskari']),
  evening('s-tue-pm', '2026-12-15', []),

  // Wednesday
  morning('s-wed-am', '2026-12-16', ['v-student']),
  evening('s-wed-pm', '2026-12-16', ['v-jussi']),
  {
    id: 's-wed-foster',
    type: 'foster',
    date: '2026-12-16',
    start: '15:00',
    end: '16:00',
    assignees: [],
    catId: 'cat-kittens',
  },

  // Thursday
  morning('s-thu-am', '2026-12-17', ['v-new', 'v-maria']),
  evening('s-thu-pm', '2026-12-17', ['v-student']), // Aino has asked for a swap (see initialSwapRequests)
  {
    id: 's-thu-vet',
    type: 'vet',
    date: '2026-12-17',
    start: '10:30',
    end: '12:00',
    assignees: ['v-driver'],
    catId: 'cat-viiru',
    carrierNumber: 3,
    clinicId: 'clinic-a',
    reason: 'Yearly vaccination',
  },

  // Friday
  morning('s-fri-am', '2026-12-18', []),
  evening('s-fri-pm', '2026-12-18', ['v-oskari']),

  // Saturday
  morning('s-sat-am', '2026-12-19', ['v-kaisa']),
  evening('s-sat-pm', '2026-12-19', []),
  adoption('s-sat-adopt', '2026-12-19', ['v-student', 'v-new']),
  {
    id: 's-sat-vet',
    type: 'vet',
    date: '2026-12-19',
    start: '09:00',
    end: '10:30',
    assignees: [],
    catId: 'cat-miro',
    carrierNumber: 1,
    clinicId: 'clinic-b',
    reason: 'Dental check',
  },

  // Sunday
  morning('s-sun-am', '2026-12-20', ['v-jussi']),
  evening('s-sun-pm', '2026-12-20', ['v-maria']),
  adoption('s-sun-adopt', '2026-12-20', []),
];

// Pending swap requests at app start. A swap request means: "I am booked
// on this shift but need someone else to take my place".
export const initialSwapRequests = [
  { id: 'swap-1', shiftId: 's-thu-pm', fromVolunteerId: 'v-student' },
  { id: 'swap-2', shiftId: 's-sun-am', fromVolunteerId: 'v-jussi' },
];
