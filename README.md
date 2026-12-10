# PawShift

**Volunteer shift scheduling prototype for a small cat shelter**
Product Design and Development project, Savonia University of Applied Sciences.

A small shelter (≈40 volunteers, ≈30 cats) currently schedules with a shared spreadsheet and WhatsApp, which leads to missed shifts, duplicate bookings, lost swap requests and communication problems. PawShift is a **three-screen React Native (Expo) prototype** that shows how a simple mobile app could solve these problems.

> ⚠️ **This is a student prototype, not a production system.** See [Limitations](#limitations).

---

## Contents

1. [Features](#features)
2. [Requirements](#requirements)
3. [Installation](#installation)
4. [Running the app with Expo Go](#running-the-app-with-expo-go)
5. [Testing](#testing)
6. [Demo scenarios to try](#demo-scenarios-to-try)
7. [Design](#design)
8. [Project structure](#project-structure)
9. [How the code works](#how-the-code-works)
10. [UI ID and requirement traceability](#ui-id-and-requirement-traceability)
11. [Limitations](#limitations)

---

## Features

| Screen | What it does |
|---|---|
| **1. Weekly schedule** | Timetable of the full Mon–Sun week (14–20 Dec 2026) with compact shift rows, a week strip showing which days still have gaps, a compact demo profile selector, coordinator overview (unfilled shifts, open places, swap requests, collapsible "needs attention" list) and All / Open / My shifts filters. |
| **2. Shift details** | Shift time, place, status, volunteers and responsibilities; restrictions (medication, driving) only where relevant. Volunteers can join, cancel, and request / withdraw / accept swaps. The coordinator can assign, reassign and release volunteers. Every action ends with a "Done" or "Not possible" message that explains why. |
| **3. Cat care** | Care reference for each cat (the brief's facts — Miro bites when picked up; Pätkä's medicine at 18:00 — shown as labelled warnings) and veterinary trips (date, time, cat, carrier number, pick-up, clinic name and address). Everything not in the project brief (other cats, cat details, all vet-trip and clinic details) is clearly labelled as **demonstration data**. |

**Booking rules enforced** (`src/logic/bookingRules.js`):

- No duplicate bookings (same volunteer twice on one shift).
- No overlapping bookings (two shifts at the same time on the same day).
- Untrained (new) volunteers cannot book shifts where medication is given **alone** (evening feeding).
- Driver-only volunteers can only book veterinary trips.
- Veterinary trips need a volunteer who can drive.
- Full shifts cannot be booked.
- The same rules apply to joining, accepting swaps **and** coordinator assignment.

**Five demo profiles**

| Profile | Name | Behaviour in the app |
|---|---|---|
| Coordinator | Sanna | Sees the coordinator overview and the management panel (assign / reassign / release). |
| Student volunteer | Aino | Sees "availability this week"; has a pending swap request on Thursday evening. |
| Retired volunteer | Eero | Works Tuesday mornings. Choosing this profile turns on **Large text** and the **My shifts** filter. |
| Volunteer driver | Mikko | Can only book vet trips; the Cat care screen shows trips first. |
| New volunteer | Lena | Blocked from evening feeding (medication given alone). |

**Accessibility and UI**

- Restrained forest-green / off-white palette; every text colour checked for WCAG AA contrast (see [Design](#design)).
- Native system font at platform-like sizes (15–22 dp). The phone's **system font size setting is respected**, plus an in-app **Large text** switch (×1.25).
- Touch targets at least 48 dp high; buttons and rows grow when text is larger instead of clipping it.
- Status is never shown by colour alone: symbols **and** words (`○ 1 place open`, `✓ Full`, `⇄ Swap requested`, `Your shift`, "You" in volunteer lists).
- Layouts wrap on narrow screens (checked at 320 px and 360 px wide, with large text).
- Screen-reader labels, header roles and announced messages.
- Android back button / back gesture: Shift details and Cat care return to the Schedule; on the Schedule, Android's default applies (rule unit-tested in `src/logic/navigation.js`).
- No animations beyond simple pressed-state feedback.

---

## Requirements

| Tool | Version |
|---|---|
| Node.js | 20 LTS or newer (developed with Node 22) |
| npm | comes with Node |
| Expo SDK | **58** (`expo ~58.1.2`, React Native 0.88, React 19.3) |
| Phone | Android or iPhone with the **Expo Go** app installed from Google Play / App Store |

> **Expo Go version:** the store version of Expo Go supports the latest Expo SDK. This project uses SDK 58. If Expo Go says the project is incompatible, update Expo Go from the store. If your Expo Go only supports a different SDK, see [Expo's SDK upgrade guide](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/).

---

## Installation

```bash
git clone https://github.com/talalkhanlive-cmd/PawShift.git
```

```bash
cd PawShift
```

```bash
npm install
```

Runtime dependencies are kept minimal: `expo`, `expo-status-bar`, `react`, `react-native` and `react-native-safe-area-context` (all included in Expo Go). `jest` and `jest-expo` are development-only, for tests.

---

## Running the app with Expo Go

1. Install **Expo Go** on your phone.
2. Connect the phone and the computer to the **same Wi-Fi network**.
3. Start the development server:

   ```bash
   npx expo start
   ```

4. A QR code appears in the terminal.
   - **Android:** open Expo Go → *Scan QR code*.
   - **iPhone:** open the normal **Camera** app, scan the QR code and tap the Expo Go banner.
5. The app loads on the phone. Saving a file on the computer reloads the app automatically.

**If the phone cannot connect** (for example on school or public Wi-Fi that blocks devices from seeing each other), use a tunnel:

```bash
npx expo start --tunnel
```

(The first time, Expo may ask to install `@expo/ngrok`; answer yes.)

**Useful keys** in the terminal while `expo start` is running: `r` reloads the app, `m` opens the developer menu, `Ctrl+C` stops the server.

**Reset the data:** all data lives in memory. Reloading the app (`r` in the terminal, or shaking the phone → *Reload*) resets everything to the sample data.

---

## Testing

### 1. Automated unit tests (booking logic)

```bash
npm test
```

Runs **40 Jest tests**: the 33 booking-logic tests in `__tests__/bookingRules.test.js`, 4 back-button tests in `__tests__/navigation.test.js` and 3 volunteer-list tests in `__tests__/pickerCandidates.test.js`. They cover:

- sample data integrity (7 days, all 5 shift types, unique ids, no initial double bookings)
- overlap detection (overlapping / touching / different days)
- status labels and the unfilled-shift count
- every rule: duplicate, overlap, medication training, driver-only, driver needed, full shift, coordinator
- every action: join, cancel, request / withdraw / accept swap, assign, release, reassign
- that actions never mutate the original data (important for React state)
- the Android back-button rule for each of the three screens
- who appears in the coordinator's volunteer list (the person being replaced is left out when reassigning)

### 2. Bundle check (syntax and imports)

```bash
npm run check
```

Builds the JavaScript bundle for Android and iOS exactly as Expo does (output in `dist/`, which is git-ignored). If any file has a syntax error or a broken import, this command fails.

### 3. Dependency check

```bash
npx expo-doctor
```

Checks that all package versions match Expo SDK 58 (needs internet).

### 4. Manual testing on a phone

Use the [demo scenarios](#demo-scenarios-to-try) below as a test checklist. Also try:

- Phone **Settings → Display → Font size** at the largest value: text should grow and wrap, nothing should be cut off.
- The in-app **Large text** switch.
- A screen reader (TalkBack / VoiceOver): status lines and messages should be read as words.
- **Android back button / back gesture:**
  1. Schedule → tap a shift → press back → the Schedule is shown again.
  2. Cat care tab → press back → the Schedule is shown.
  3. Cat care → *Open trip* → press back → the Schedule is shown (same as the "‹ Schedule" link).
  4. On the Schedule → press back → Android leaves the app (in Expo Go this returns to Expo Go).

### What has been tested so far

| Check | Status |
|---|---|
| `npm test` — 40 unit tests (33 booking logic + 4 back button + 3 volunteer list) | ✅ passed |
| `npm run check` — Android + iOS bundles build | ✅ passed |
| `npx expo-doctor` | 18/20 passed; the 2 remaining checks need Expo's online API, which was not reachable in the development environment — run it again on your own computer |
| Rendering + all demo scenarios clicked through automatically in a desktop browser (react-native-web, 360 px and 320 px wide, normal and large text, no console errors, no horizontal overflow) | ✅ passed |
| App launches on a physical Android phone (Expo Go, started from GitHub Codespaces) | ✅ confirmed by the project team |
| **Comprehensive functionality testing on a physical phone** (all scenarios, back button, system font size, screen reader) | ❌ **not completed yet** — to be carried out by the project team |
| Testing on an iPhone | ❌ not done |

The browser check was only a development aid. It is not the same as testing on a real phone. In particular, fonts, the status bar, safe areas, the Android back button and the phone's own font-size setting must be checked on a device. (One known browser-only difference: react-native-web draws the "Large text" switch knob in its own colour; on a phone the white knob from the code is used.)

---

## Demo scenarios to try

| # | Profile | Steps | Expected result |
|---|---|---|---|
| 1 | Sanna (coordinator) | Look at the Schedule | Summary shows **9 unfilled shifts, 11 open places, 2 swap requests**; week strip shows ○ marks on Tue, Wed, Fri, Sat, Sun |
| 2 | Sanna | *Show 10 shifts needing attention* → Sat vet trip → *Assign volunteer to open place* → **Kaisa** | ✕ *Overlapping booking* (Kaisa is on Sat morning 07–10) |
| 3 | Sanna | Same list → **Mikko** | ✓ Assigned; unfilled count drops to 8 |
| 4 | Sanna | Mon morning → *Reassign* Maria → **Jussi** | ✕ *Duplicate booking* |
| 5 | Sanna | Thu evening → *Reassign* Aino → **Helmi** | ✓ Reassigned, Aino's swap request disappears |
| 6 | Lena (new) | Tue evening → *Join this shift* | ✕ Medication given alone, not trained |
| 7 | Lena | Fri morning → *Join* | ✓ Joined |
| 8 | Mikko (driver) | Fri morning → *Join* | ✕ Driver-only volunteer |
| 9 | Mikko | Cat care tab | Vet trips first, his Thursday trip marked "Your trip" |
| 10 | Aino (student) | Sun morning → *Take Jussi's place (swap)* | ✓ Swap accepted |
| 11 | Aino | Same shift → *Ask for a swap* → *Withdraw swap request* → *Cancel my booking* | ✓ messages for each step; shift shows "○ places open" again |
| 12 | Eero (retired) | Choose profile | Large text ON, filter *My shifts* shows only Tuesday morning |
| 13 | Any | Tap a day in the week strip | Timetable jumps to that day |

---

## Design

The interface is meant to feel like a practical tool for shelter volunteers, not a website on a small screen. Each screen was designed for its own job rather than from one shared template.

### Palette

| Role | Colour | Contrast | Used for |
|---|---|---|---|
| Forest green | `#34594B` | 7.85:1 on white | Only accent colour: primary buttons, active tab, section titles, times |
| Warm off-white | `#F7F6F2` | — | App background, header |
| White | `#FFFFFF` | — | Lists and content areas |
| Dark charcoal | `#242824` | 14.96:1 on white | Main text |
| Muted grey-green | `#68716A` | 5.05:1 on white, 4.67:1 on off-white | Secondary text |
| Warning amber | `#A66A24` | 4.46:1 on white | **Markers only** (bars, underlines) |
| Amber text *(derived)* | `#8A5519` | 6.19:1 on white | Amber **text** ("○ 1 place open", warnings) |
| Brick red *(added)* | `#9A3B2E` | 6.91:1 on white | Error messages and destructive buttons only |
| Divider | `#DDE1DB` | — | 1 dp lines |

`#A66A24` is just below the 4.5:1 WCAG AA minimum for normal text, so it is used for non-text marks (which need 3:1) and a darker shade of the same hue is used for amber text. The palette had no error colour, so one muted brick red was added for "Not possible" messages and cancel / release buttons. All values live in `src/theme.js`.

### Main design decisions

- **Native structure instead of cards.** Content sits in full-width white lists separated by thin dividers, like native iOS / Android lists. Cards, shadows, gradients and pill shapes were removed.
- **Compact app bar.** Screen title at a normal size, no brand banner. The "Large text" switch stays in the header so it can be reached on every screen.
- **Text-only tabs** with a bar above the active tab, so the active tab is shown by weight and position as well as colour. No icon library is needed.
- **Schedule as a timetable.** Time in a fixed left column, the shift name, then the volunteers ("You" for yourself), then one plain status line. Unfilled shifts have a light amber background, a thick amber left bar **and** the words "○ x places open".
- **Week strip.** The seven days with "○ number" for days that still have gaps, so a coordinator sees where help is needed before reading the list. Tapping a day jumps to it. It is hidden under "My shifts", where it would only push the user's own shifts down.
- **Compact summaries.** The coordinator overview is two lines plus a collapsible "needs attention" list, with no extra padding around the link (its touch area stays at least 48 dp). Volunteers see their next shift instead of a greeting.
- **Shift details as one page.** Sections are separated by lines, actions are placed high on the page, and restrictions appear only on shifts that have one. Booking (filled green), swapping (green outline) and cancelling (red outline, set apart and explained) look different on purpose. The coordinator's Reassign / Release buttons sit next to the person they affect.
- **Cat care as a reference sheet.** Every cat entry follows the same order: name → warnings (labelled "Handling warning" or "Medication") → "Demo details". Vet trips use aligned label–value rows like a transport sheet.
- **Real facts vs. invented data.** Only two cat facts come from the project brief (Miro bites when picked up; Pätkä's medicine at 18:00) and they are the only warnings shown. No medication dose or method is shown, because the brief gives none. Everything invented is marked: a "Demonstration data" notice above the cats and above the vet trips, the label "Demo details" on each cat, "(demo)" on clinic fields, and "Transport (demonstration data)" on the Shift details screen.
- **App icon.** A warm-white calendar sheet holding a forest-green paw print, on forest green: "shifts" + "cats" in two palette colours. See [App icon](#app-icon).
- **No decorative emojis.** Only functional text symbols remain (○ ✓ ⇄ ›), always next to words.

### App icon

| File | Size | Purpose |
|---|---|---|
| `assets/icon.png` | 1024 × 1024, no transparency | Main icon (iOS and general); set as `expo.icon` |
| `assets/android-icon-foreground.png` | 1024 × 1024, transparent | Android adaptive icon foreground; the symbol is scaled to stay inside Android's 66 dp safe zone under any launcher mask |
| `#34594B` (colour) | — | Android adaptive icon background (`android.adaptiveIcon.backgroundColor`) |
| `assets/android-icon-monochrome.png` | 1024 × 1024, transparent | Android 13+ themed icon |
| `assets/favicon.png` | 48 × 48 | Web build only |

The icons are drawn in code by [`scripts/make_icons.py`](scripts/make_icons.py) (Python 3 + Pillow; a development tool, not an app dependency). To change the icon, edit the shapes or colours in that script and run:

```bash
python3 scripts/make_icons.py assets
```

> **Note:** when the app runs inside Expo Go, the phone's home screen shows Expo Go's own icon. The PawShift icon is used when the app is built as its own app (for example with EAS Build or a development build).

### Screenshots

Browser renders made during development with react-native-web in headless Chromium (**not screenshots from a physical phone**), in [`docs/screenshots/`](docs/screenshots/). File names start with the screen width (360 or 320 px); "large" means the in-app Large text switch was on (the retired profile turns it on automatically).

| View | 360 px | 320 px, large text |
|---|---|---|
| Schedule — coordinator | [360-1](docs/screenshots/360-1-coord-schedule.png), [needs attention](docs/screenshots/360-1b-coord-attention.png) | [320-4](docs/screenshots/320-4-coord-large-schedule.png) |
| Schedule — retired volunteer | [360-7](docs/screenshots/360-7-retired-schedule.png) | [320-7](docs/screenshots/320-7-retired-schedule.png) |
| Shift details — coordinator | [360-2 (assign picker)](docs/screenshots/360-2-coord-details-vet-picker.png) | [320-5 (swap request)](docs/screenshots/320-5-coord-large-details-swap.png) |
| Shift details — retired volunteer | [360-8](docs/screenshots/360-8-retired-details.png) | [320-8](docs/screenshots/320-8-retired-details.png) |
| Shift details — other profiles | [new volunteer, blocked](docs/screenshots/360-10-new-medication-error.png), [student, own shift](docs/screenshots/360-13-student-large-own-shift.png) | |
| Cat care — coordinator | [360-3](docs/screenshots/360-3-coord-catcare.png) | [320-6](docs/screenshots/320-6-coord-large-catcare.png) |
| Cat care — retired / driver | [retired](docs/screenshots/360-9-retired-catcare.png), [driver](docs/screenshots/360-11-driver-catcare.png) | [320-9](docs/screenshots/320-9-retired-catcare.png) |

---

## Project structure

```
PawShift/
├── App.js                     Root component: holds all state, 3-tab navigation
├── index.js                   Expo entry point (registers App)
├── app.json                   Expo configuration (name, icons, colours)
├── package.json               Dependencies and npm scripts
├── assets/                    PawShift app icon files (see App icon)
├── scripts/
│   └── make_icons.py          Draws the icon files (development tool)
├── docs/screenshots/          Browser renders of the three screens (see Design)
├── __tests__/
│   ├── bookingRules.test.js   Unit tests for the booking rules (33)
│   ├── navigation.test.js     Unit tests for the Android back button (4)
│   └── pickerCandidates.test.js  Unit tests for the volunteer list (3)
└── src/
    ├── theme.js               Colours, font sizes, spacing, contrast notes (change the look here)
    ├── data/                  HARD-CODED SAMPLE DATA
    │   ├── volunteers.js      11 volunteers incl. the 5 demo profiles
    │   ├── shifts.js          Shift types + the sample week + initial swap requests
    │   └── cats.js            Cat facts from the brief + labelled demo details + DEMO clinics
    ├── logic/                 PURE FUNCTIONS (no React)
    │   ├── bookingRules.js    All scheduling rules and actions
    │   ├── format.js          Date/time formatting
    │   ├── navigation.js      Android back-button rule
    │   └── pickerCandidates.js  Who is listed in the assign / reassign list
    ├── components/            REUSABLE UI PIECES
    │   ├── AppText.js         Text with large-text support (use instead of <Text>)
    │   ├── AppButton.js       Touch-friendly button: primary / secondary / danger / plain
    │   ├── MessageBanner.js   Done / Not possible / Important / Note message
    │   ├── AppHeader.js       Compact top bar (title, profile, large-text switch)
    │   ├── TabBar.js          Bottom navigation (3 text tabs)
    │   ├── ProfileSelector.js Compact demo profile chooser
    │   ├── WeekStrip.js       Mon–Sun strip with unfilled-shift marks (Screen 1)
    │   ├── ShiftRow.js        One shift in the timetable (Screen 1)
    │   ├── ShiftStatusText.js Status as one line of symbols + words
    │   └── InfoRow.js         Label–value row for reference data (Screens 2 and 3)
    └── screens/               THE THREE SCREENS
        ├── ScheduleScreen.js      Screen 1
        ├── ShiftDetailsScreen.js  Screen 2
        └── CatCareScreen.js       Screen 3
```

---

## How the code works

### Data flow

```
src/data/*  ──(initial values)──►  App.js useState
                                      │  props (data + callback functions)
                                      ▼
                             Screens & components
                                      │  button press
                                      ▼
                     bookingRules.js action, e.g. joinShift(state, shiftId, user)
                                      │  returns { ok, message, shifts, swapRequests }
                                      ▼
                    Screen shows message; if ok → App.js stores new state → UI re-renders
```

### Key ideas

- **One source of truth.** `App.js` keeps `{ shifts, swapRequests }` in one `useState`. Only the functions in `bookingRules.js` produce new versions of it.
- **Rules are separate from the UI.** `bookingRules.js` has no React code. `checkCanBook(volunteer, shift, allShifts)` contains every eligibility rule and is used by join, accept-swap, assign and reassign, so the rules cannot drift apart.
- **Immutable updates.** Actions return new arrays (`map`, `filter`, spread `...`) instead of changing the old ones. React compares references to decide what to re-render.
- **Simple navigation.** `activeTab` state + `TabBar` instead of a navigation library. Tapping a shift sets `selectedShiftId` and switches to the details tab.
- **Shift details reset automatically.** `ShiftDetailsScreen` receives `key={shiftId + userId}`; when the key changes React creates a fresh screen, which clears old messages.
- **Large text.** `AppText` reads a multiplier from `TextScaleContext` (React Context) provided in `App.js`. System font scaling is applied by React Native on top of that.

### Important functions (`src/logic/bookingRules.js`)

| Function | Purpose |
|---|---|
| `shiftsOverlap(a, b)` | Same date and intersecting times (touching times are OK). |
| `freePlaces(shift)` | Capacity minus booked volunteers. |
| `getShiftStatuses(shift, swapRequests)` | Badges: OPEN / ASSIGNED and SWAP REQUESTED. |
| `getWeekSummary(shifts, swapRequests)` | Numbers for the coordinator overview. |
| `checkCanBook(volunteer, shift, allShifts)` | All eligibility rules, returns `{ ok, message }`. |
| `joinShift`, `cancelShift` | Volunteer booking. |
| `requestSwap`, `withdrawSwap`, `acceptSwap` | Swap workflow. A swap request keeps the requester booked until someone eligible accepts. |
| `assignVolunteer`, `releaseVolunteer`, `reassignVolunteer` | Coordinator management. |

### Common modifications

- **Change colours / font sizes:** edit `src/theme.js`.
- **Change the app icon:** edit and run `scripts/make_icons.py` (see [App icon](#app-icon)).
- **Add a volunteer:** add an object to `src/data/volunteers.js` (to make them a demo profile, add the id to `DEMO_PROFILE_IDS`).
- **Add or move a shift:** edit `initialShifts` in `src/data/shifts.js`. Use a date from `WEEK_DAYS`.
- **Change what a shift type requires:** edit `SHIFT_TYPES` in `src/data/shifts.js` (e.g. `capacity`, `independentMedication`, `requiresDriver`).
- **Add a new rule:** add a check inside `checkCanBook` and a test in `__tests__/bookingRules.test.js`.

---

## UI ID and requirement traceability

Every meaningful UI element has a **UI ID** (also used as the React Native `testID`) and a **proposed requirement ID**. The IDs are also written in comments in the source files. Repeated elements get a suffix, e.g. `UI-SCH-08-s-mon-am`.

### Proposed requirements

| Req ID | Requirement |
|---|---|
| REQ-NAV-01 | The app has exactly three screens reachable from a text-labelled bottom tab bar. |
| REQ-NAV-02 | The Android back button returns to the Weekly Schedule from the other two screens. |
| REQ-ACC-01 | Shift status is communicated with text labels and symbols, not colour alone. |
| REQ-ACC-02 | Text supports system font scaling and an in-app large text mode. |
| REQ-ACC-03 | Interactive elements are at least 48 dp high. |
| REQ-SCH-01 | Display the full seven-day weekly schedule. |
| REQ-SCH-02 | Provide a demonstration user-profile selector. |
| REQ-SCH-03 | Display available (open), assigned and swap-requested shifts. |
| REQ-SCH-04 | Show the number of unfilled shifts. |
| REQ-SCH-05 | Provide All Shifts, Open Shifts and My Shifts filters. |
| REQ-SCH-06 | Display shift date, time, type and assigned volunteer(s). |
| REQ-SCH-07 | Provide a coordinator overview of the week. |
| REQ-SCH-08 | Show profile-specific guidance (student, retired, driver, new). |
| REQ-DET-01 | Show shift information and responsibilities. |
| REQ-DET-02 | Eligible volunteers can join an open shift. |
| REQ-DET-03 | Volunteers can cancel their own shifts. |
| REQ-DET-04 | Volunteers can request a shift swap. |
| REQ-DET-05 | Volunteers can withdraw their swap request. |
| REQ-DET-06 | Eligible volunteers can accept another volunteer's swap request. |
| REQ-DET-07 | The coordinator can assign volunteers. |
| REQ-DET-08 | The coordinator can reassign a place to another volunteer. |
| REQ-DET-09 | The coordinator can release a volunteer from a shift. |
| REQ-DET-10 | Duplicate bookings are prevented. |
| REQ-DET-11 | Overlapping bookings are prevented. |
| REQ-DET-12 | Untrained volunteers cannot book shifts requiring independent medication administration. |
| REQ-DET-13 | Driver-only profiles cannot book non-driving shifts. |
| REQ-DET-14 | Veterinary trips can only be booked by volunteers who can drive. |
| REQ-DET-15 | Clear confirmation and error messages are displayed. |
| REQ-CAT-01 | Display cat-specific care notes. |
| REQ-CAT-02 | Show Miro's warning: bites when picked up. |
| REQ-CAT-03 | Show Pätkä's medicine time: 18:00. |
| REQ-CAT-04 | Display vet trip date, time, cat, carrier number, clinic name and address. |
| REQ-CAT-05 | Clearly label invented cat, veterinary and clinic information as demonstration data. |
| REQ-GEN-01 | No backend: data is hard-coded and held in React state. |

### UI elements

| UI ID | Element | Req ID | File |
|---|---|---|---|
| UI-HDR-01 | Header with screen title | REQ-NAV-01 | AppHeader.js |
| UI-HDR-02 | "Viewing as" current profile | REQ-SCH-02 | AppHeader.js |
| UI-HDR-03 | Large text switch | REQ-ACC-02 | AppHeader.js |
| UI-NAV-01 | Bottom tab bar | REQ-NAV-01 | TabBar.js |
| UI-NAV-02 | Schedule tab | REQ-NAV-01 | TabBar.js |
| UI-NAV-03 | Shift tab | REQ-NAV-01 | TabBar.js |
| UI-NAV-04 | Cat care tab | REQ-NAV-01 | TabBar.js |
| UI-SCH-01 | Weekly schedule scroll area | REQ-SCH-01 | ScheduleScreen.js |
| UI-SCH-02 | Demo profile selector (`-toggle`, `-<volunteerId>`) | REQ-SCH-02 | ProfileSelector.js |
| UI-SCH-03 | Coordinator overview | REQ-SCH-07 | ScheduleScreen.js |
| UI-SCH-04 | Unfilled shifts count | REQ-SCH-04 | ScheduleScreen.js |
| UI-SCH-05 | Filter control (`-all`, `-open`, `-mine`) | REQ-SCH-05 | ScheduleScreen.js |
| UI-SCH-06-&lt;date&gt; | Day section | REQ-SCH-01 | ScheduleScreen.js |
| UI-SCH-07 | Empty filter message | REQ-SCH-05 | ScheduleScreen.js |
| UI-SCH-08-&lt;shiftId&gt; | Shift row | REQ-SCH-06 | ShiftRow.js |
| UI-SCH-09-&lt;shiftId&gt; | Status line on the row | REQ-SCH-03, REQ-ACC-01 | ShiftRow.js |
| UI-SCH-10 | Personal summary (next shift, role note) | REQ-SCH-08 | ScheduleScreen.js |
| UI-SCH-11-&lt;shiftId&gt; | "Needs attention" item | REQ-SCH-07 | ScheduleScreen.js |
| UI-SCH-11-toggle | Show / hide "needs attention" list | REQ-SCH-07 | ScheduleScreen.js |
| UI-SCH-12 | Week strip (`-<date>` per day) | REQ-SCH-01, REQ-SCH-04 | WeekStrip.js |
| UI-DET-00 | "No shift selected" message | REQ-DET-01 | ShiftDetailsScreen.js |
| UI-DET-01 | Shift summary | REQ-DET-01 | ShiftDetailsScreen.js |
| UI-DET-02 | Status line | REQ-SCH-03, REQ-ACC-01 | ShiftDetailsScreen.js |
| UI-DET-03 | Confirmation / error message | REQ-DET-15 | ShiftDetailsScreen.js |
| UI-DET-04 | Booking restriction (shown only when one applies) | REQ-DET-12, 13, 14 | ShiftDetailsScreen.js |
| UI-DET-05 | Responsibilities | REQ-DET-01 | ShiftDetailsScreen.js |
| UI-DET-06 | Volunteers on this shift | REQ-DET-01, REQ-SCH-06 | ShiftDetailsScreen.js |
| UI-DET-07 | "Your actions" section | REQ-DET-02 – 06 | ShiftDetailsScreen.js |
| UI-DET-08 | Cancel my booking | REQ-DET-03 | ShiftDetailsScreen.js |
| UI-DET-09 | Request a swap | REQ-DET-04 | ShiftDetailsScreen.js |
| UI-DET-10 | Withdraw swap request | REQ-DET-05 | ShiftDetailsScreen.js |
| UI-DET-11 | Join this shift | REQ-DET-02, 10 – 14 | ShiftDetailsScreen.js |
| UI-DET-12-&lt;swapId&gt; | Accept swap | REQ-DET-06 | ShiftDetailsScreen.js |
| UI-DET-13 | Coordinator controls (inside the volunteer list) | REQ-DET-07 – 09 | ShiftDetailsScreen.js |
| UI-DET-14-&lt;volunteerId&gt; | Reassign | REQ-DET-08 | ShiftDetailsScreen.js |
| UI-DET-15-&lt;volunteerId&gt; | Release | REQ-DET-09 | ShiftDetailsScreen.js |
| UI-DET-16 | Assign volunteer | REQ-DET-07 | ShiftDetailsScreen.js |
| UI-DET-17 | Volunteer picker (`-<volunteerId>`; when reassigning, the person being replaced is not listed) | REQ-DET-07, 08 | ShiftDetailsScreen.js |
| UI-DET-18 | Close picker | REQ-DET-07, 08 | ShiftDetailsScreen.js |
| UI-DET-19 | Transport info (vet trips), titled "demonstration data" | REQ-CAT-04, REQ-CAT-05 | ShiftDetailsScreen.js |
| UI-DET-20 | "‹ Schedule" back link (top of screen) | REQ-NAV-01 | ShiftDetailsScreen.js |
| UI-CAT-01 | Demonstration data notice (above the vet trips) | REQ-CAT-05 | CatCareScreen.js |
| UI-CAT-02 | Vet trips section (`-<shiftId>` per trip) | REQ-CAT-04 | CatCareScreen.js |
| UI-CAT-03 | Cat care notes section | REQ-CAT-01 | CatCareScreen.js |
| UI-CAT-04-&lt;catId&gt; | Cat entry | REQ-CAT-01 | CatCareScreen.js |
| UI-CAT-05-&lt;catId&gt;-&lt;n&gt; | Cat warning (Miro handling warning, Pätkä medication) | REQ-CAT-02, 03 | CatCareScreen.js |
| UI-CAT-06-&lt;shiftId&gt; | "Open trip" button | REQ-NAV-01 | CatCareScreen.js |
| UI-CAT-07 | Demonstration data notice (above the cats) | REQ-CAT-05 | CatCareScreen.js |
| UI-CAT-08-&lt;catId&gt; | "Demo details" of one cat | REQ-CAT-05 | CatCareScreen.js |

---

## Limitations

This prototype demonstrates the **user interface and booking rules only**. It is not a multi-user scheduling system.

- **No backend or database.** Data is hard-coded and kept in memory. Every change is lost when the app reloads, and changes on one phone are invisible on other phones.
- **No real users or login.** The profile selector simulates five users on one device. There is no authentication, no permissions on a server and no privacy protection.
- **No notifications.** Swap requests and changes are not pushed to anyone (a real system would need push notifications or e-mail).
- **One fixed sample week** (14–20 Dec 2026). No calendar navigation, recurring shifts (e.g. Eero's "every Tuesday") or real dates.
- **Sample data is small** (11 volunteers, 5 cats, 19 shifts) compared with the real shelter (≈40 volunteers, ≈30 cats).
- **Simplified rules.** E.g. "medication given alone" is a flag on the shift type; there is no training register, availability calendar, travel time between shifts or minimum notice for cancellations.
- **Invented demonstration data.** Apart from the two facts in the project brief (Miro bites when picked up; Pätkä's medicine at 18:00), all cat details and all veterinary-trip and clinic details (dates, carriers, reasons, pick-up, clinics, addresses, phone numbers) are invented.
- **Physical-device testing is incomplete.** The app has been launched on one Android phone with Expo Go; comprehensive functionality testing on a physical device has not been completed, it has not been tested on an iPhone (see [Testing](#testing)), and no formal accessibility audit has been carried out.
- English only.
