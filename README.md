
# PawShift – Cat Shelter Volunteer Scheduling

PawShift is a mobile application prototype designed to help cat shelters manage volunteer schedules, shift assignments and cat care information.

**University:** Savonia University of Applied Sciences  
**Course:** Product Design and Development  
**Year:** 2026  
**Project status:** Working prototype

## 1. Project Background

The project is based on a cat shelter with approximately 40 volunteers and 30 cats. 
The main problems include:

- Missed volunteer shifts
- Duplicate and overlapping bookings
- Lost shift swap requests
- Communication difficulties
- Difficulty finding replacement volunteers
- Accessing important cat care information

PawShift provides a simple mobile application to address these problems.

## 2. My Contribution

During this project, I worked on understanding the requirements, planning the application, reviewing the design, testing functionality and making improvements.

My main activities included:

- Analysing project requirements
- Planning the application structure
- Reviewing user interface design
- Working on application functionality
- Testing different volunteer profiles
- Identifying problems and checking improvements
- Testing the application on my Android phone
- Managing the GitHub repository
- Configuring GitHub Codespaces
- Running automated tests
- Preparing technical documentation

## 3. Application Screens

The application consists of three main screens.

### Weekly Schedule

- Displays the weekly volunteer schedule.
- Shows available and assigned shifts.
- Displays unfilled shifts and swap requests.
- Provides All, Open and My Shifts filters.
- Allows switching between volunteer profiles.
- Provides a coordinator overview.

### Shift Details

- Displays shift information and responsibilities.
- Allows volunteers to book and cancel shifts.
- Supports requesting, withdrawing and accepting swaps.
- Allows coordinators to assign, reassign and release volunteers.
- Displays confirmation and error messages.

### Cat Care

- Displays cat care information.
- Shows important handling warnings.
- Displays medication times.
- Provides veterinary trip information.
- Displays demonstration data separately from the facts provided in the project brief.

## 4. Volunteer Profiles

| Name | Profile | Main responsibility |
|---|---|---|
| Sanna | Coordinator | Manages volunteer assignments |
| Aino | Student | Books shifts and requests swaps |
| Eero | Retired volunteer | Works Tuesday mornings |
| Mikko | Driver | Handles veterinary transportation |
| Lena | New volunteer | Performs tasks according to training restrictions |

The five profiles demonstrate different user needs and responsibilities.

## 5. Booking Rules

The application checks the following rules:

- Duplicate bookings are prevented.
- Overlapping bookings are prevented.
- Full shifts cannot accept additional volunteers.
- Untrained volunteers cannot independently administer medication.
- Driver-only volunteers can only book veterinary trips.
- Veterinary trips require an eligible driver.
- Coordinator assignments follow the same booking rules.

The booking rules are separated from the user interface to maintain consistent application behaviour.

## 6. User Interface and Accessibility

The application uses a simple forest-green and off-white colour scheme.

Main design features:

- Clear and readable text
- Simple navigation
- Touch-friendly buttons
- Large text mode
- System font scaling
- Confirmation and error messages
- Status information using text and symbols
- Layouts suitable for smaller mobile screens

The retired volunteer profile automatically enables large text mode.

The application uses a custom calendar and paw-print icon representing cats and volunteer scheduling.

## 7. Technologies Used

| Technology | Purpose |
|---|---|
| JavaScript | Application programming |
| React Native | Mobile application interface |
| Expo SDK 58 | Mobile development framework |
| Node.js | Development environment |
| npm | Dependency management |
| Jest | Automated testing |
| GitHub | Source code management |
| GitHub Codespaces | Development environment |
| Expo Go | Mobile application testing |

## 8. Project Structure

```bash
PawShift-Mobile/
├── App.js
├── app.json
├── index.js
├── package.json
├── package-lock.json
├── README.md
│
├── assets/
│   ├── icon.png
│   ├── favicon.png
│   ├── android-icon-foreground.png
│   └── android-icon-monochrome.png
│
├── docs/
│   └── screenshots/
│
├── scripts/
│   └── make_icons.py
│
├── __tests__/
│   ├── bookingRules.test.js
│   ├── navigation.test.js
│   └── pickerCandidates.test.js
│
└── src/
    ├── components/
    ├── data/
    │   ├── cats.js
    │   ├── shifts.js
    │   └── volunteers.js
    ├── logic/
    │   ├── bookingRules.js
    │   ├── format.js
    │   ├── navigation.js
    │   └── pickerCandidates.js
    ├── screens/
    │   ├── ScheduleScreen.js
    │   ├── ShiftDetailsScreen.js
    │   └── CatCareScreen.js
    └── theme.js
```

The project structure separates the application interface, sample data, scheduling logic and automated tests.

## 9. How the Application Works

The application uses hard-coded sample data stored in JavaScript files.

The application workflow is:

1. Select a volunteer profile.
2. View the weekly schedule.
3. Select a shift.
4. Choose an available action.
5. Check booking eligibility.
6. Accept or reject the requested action.
7. Update the application state.
8. Display a confirmation or error message.

React state is used to manage application data and update the interface.

### Important Functions

| Function | Purpose |
|---|---|
| shiftsOverlap | Checks overlapping shifts |
| freePlaces | Calculates available places |
| checkCanBook | Checks booking eligibility |
| joinShift | Books an available shift |
| cancelShift | Cancels a booking |
| requestSwap | Creates a swap request |
| withdrawSwap | Withdraws a swap request |
| acceptSwap | Accepts a swap request |
| assignVolunteer | Assigns a volunteer |
| reassignVolunteer | Replaces a volunteer |
| releaseVolunteer | Removes a volunteer assignment |

## 11. Testing

The application was tested using automated tests and manual testing on a physical Android phone through Expo Go.

### Automated Testing

```bash
npm test
```

### Final Results

| Test category | Result |
|---|---|
| Booking logic tests | 33/33 passed |
| Navigation tests | 4/4 passed |
| Volunteer selection tests | 3/3 passed |
| Total automated tests | 40/40 passed |
| Test suites | 3/3 passed |
| Failed tests | 0 |
| Android application bundling | Successful |
| Physical Android launch | Successful |

Automated test success rate: 100%.

### Manual Testing

I tested the main application features, including:

- Application navigation
- Volunteer profile switching
- Shift booking
- Shift cancellation
- Shift swapping
- Coordinator assignments
- Volunteer reassignment
- Medication restrictions
- Driver restrictions
- Large text mode
- Cat care information

All 40 automated tests passed again in the final GitHub Codespaces environment.

## 12. Demo Scenarios

| Profile | Action | Expected result |
|---|---|---|
| Coordinator | Assign an eligible volunteer | Assignment successful |
| Coordinator | Assign an overlapping shift | Booking rejected |
| Student | Book an available shift | Booking successful |
| Student | Request a shift swap | Swap request displayed |
| Retired volunteer | Select profile | Large text enabled |
| Driver | Book a veterinary trip | Booking successful |
| Driver | Book a normal feeding shift | Booking rejected |
| New volunteer | Book an independent medication shift | Booking rejected |

## 13. Application Screenshots

### Weekly Schedule

![Weekly Schedule](docs/screenshots/360-1-coord-schedule.png)

### Shift Details

![Shift Details](docs/screenshots/360-2-coord-details-vet-picker.png)

### Cat Care

![Cat Care](docs/screenshots/360-3-coord-catcare.png)

### Large Text Mode

![Large Text Mode](docs/screenshots/320-7-retired-schedule.png)

Additional development screenshots are available in the docs/screenshots directory.

These images are browser renders created during development.

## 14. Limitations

PawShift is a working student prototype, not a production application.

- No backend or database.
- No real user authentication.
- Uses hard-coded demonstration data.
- Supports one sample week.
- Data resets when the application reloads.
- Changes are not shared between devices.
- No real-time notifications.
- English language only.
- Full accessibility testing has not been completed.
- The application has not been tested on an iPhone.

## 15. Future Improvements

Possible future improvements include:

- Database integration
- Secure user authentication
- Real-time data synchronisation
- Push notifications
- Calendar integration
- Volunteer availability management
- Recurring shift scheduling
- Multiple language support
- Further accessibility testing

## 16. Learning Outcomes

Through this project, I improved my understanding of mobile application development, user-centred design, software requirements, JavaScript, React Native, application testing, debugging and GitHub management.

The project also helped me understand the importance of separating application logic from the user interface and testing different user needs.

## 17. Conclusion

PawShift demonstrates how mobile technology can improve volunteer scheduling and communication in a cat shelter.

The application includes three functional screens, five volunteer profiles, booking validation rules and accessibility features.

The prototype runs successfully on an Android phone, and all 40 automated tests have passed.

The project provides a foundation for a more complete volunteer management system in the future.



   
