
# PawShift – Cat Shelter Volunteer Scheduling App

PawShift is a mobile application prototype designed to improve volunteer scheduling and communication in a cat shelter.

This project was developed as part of the Product Design and Development course at Savonia University of Applied Sciences.

## 1. Project Background

The cat shelter has approximately 40 volunteers and 30 cats. The existing scheduling process uses shared spreadsheets and WhatsApp communication.

This creates several problems:

- Missed volunteer shifts
- Duplicate bookings
- Overlapping shifts
- Lost shift swap requests
- Difficulty finding replacement volunteers
- Communication problems
- Difficulty accessing cat care information

The purpose of PawShift is to provide a simple and organised mobile application that addresses these problems.

## 2. My Contribution

During this project, I actively worked on understanding the project requirements, planning the application, making design decisions, reviewing functionality and improving the user experience.

My work included:

- Analysing user requirements
- Planning the application structure
- Reviewing and improving the user interface
- Working on application functionality
- Identifying problems and testing solutions
- Testing different volunteer profiles
- Testing the application on a physical Android phone
- Managing the GitHub repository
- Setting up the development environment
- Running and verifying automated tests
- Preparing project documentation

## 3. Project Objectives

The main objectives of PawShift are to:

- Simplify volunteer scheduling.
- Prevent duplicate and overlapping bookings.
- Make shift cancellation and swapping easier.
- Help coordinators manage volunteer assignments.
- Provide important cat care information.
- Improve accessibility for different users.
- Reduce unnecessary communication between volunteers.

## 4. Application Screens

The application consists of three main screens.

### Weekly Schedule

- Displays the complete weekly schedule.
- Shows available and assigned shifts.
- Displays unfilled shifts.
- Provides All, Open and My Shifts filters.
- Allows users to select different volunteer profiles.
- Provides a weekly overview for the coordinator.

### Shift Details

- Displays shift information and responsibilities.
- Shows assigned volunteers.
- Allows eligible volunteers to join shifts.
- Supports booking cancellation.
- Supports requesting, withdrawing and accepting swaps.
- Allows coordinators to assign, reassign and release volunteers.
- Displays confirmation and error messages.

### Cat Care

- Displays cat-specific care information.
- Shows important handling warnings.
- Displays medication schedules.
- Provides veterinary trip information.
- Clearly identifies demonstration data.

## 5. Volunteer Profiles

The application includes five demonstration profiles representing different user needs.

| Profile | Name | Responsibility |
|---|---|---|
| Coordinator | Sanna | Manages volunteer shifts and assignments |
| Student | Aino | Books shifts and requests swaps |
| Retired volunteer | Eero | Works Tuesday mornings and uses large text |
| Driver | Mikko | Handles veterinary transportation |
| New volunteer | Lena | Performs tasks according to training restrictions |

These profiles demonstrate how the application supports different users and responsibilities.

## 6. Booking Rules

The application includes scheduling rules to prevent incorrect bookings.

- A volunteer cannot book the same shift twice.
- A volunteer cannot book overlapping shifts.
- Full shifts cannot accept additional volunteers.
- Untrained volunteers cannot independently perform medication-related shifts.
- Driver-only volunteers can only book veterinary trips.
- Veterinary trips require a volunteer who can drive.
- Coordinator assignments follow the same eligibility rules.

These rules help maintain an organised and reliable volunteer schedule.

## 7. User Interface and Accessibility

The application uses a simple interface with forest-green and off-white colours.

The main design decisions include:

- Clear and readable text
- Simple navigation
- Large touch-friendly buttons
- Large text mode
- Support for system font scaling
- Clear confirmation and error messages
- Status information displayed using both text and symbols
- Layouts designed for smaller mobile screens

## 8. Technologies Used

| Technology | Purpose |
|---|---|
| JavaScript | Application programming |
| React Native | Mobile user interface |
| Expo | Mobile application development |
| Node.js | Development environment |
| npm | Dependency management |
| Jest | Automated software testing |
| GitHub | Source code management |
| GitHub Codespaces | Cloud development environment |
| Expo Go | Physical mobile device testing |

## 9. Installation and Running the Application

### Requirements

- Node.js
- npm
- Expo Go on a compatible mobile phone
- Internet connection

## 10. Project Structure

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
│   └── Application icons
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
    ├── logic/
    ├── screens/
    └── theme.js
```

The project structure separates the application interface, sample data, scheduling logic and automated tests.

This makes the application easier to understand, maintain and improve.

## 11. How the Application Works

The application uses hard-coded sample data stored in JavaScript files.

The basic application workflow is:

1. The user selects a volunteer profile.
2. The application displays the weekly schedule.
3. The user selects a shift.
4. The application checks the booking rules.
5. The requested action is accepted or rejected.
6. The application updates the schedule.
7. A confirmation or error message is displayed.

React state is used to manage application data and update the interface.

The scheduling rules are separated from the user interface so that the same rules can be applied consistently to different actions.

## 12. Testing and Validation

The application was tested using automated tests and manual testing on a physical Android phone through Expo Go.

### Automated Testing

The following command runs the automated tests:

```bash
npm test
```

### Final Test Results

| Test category | Result |
|---|---|
| Booking logic tests | 33/33 passed |
| Navigation tests | 4/4 passed |
| Volunteer selection tests | 3/3 passed |
| Total automated tests | 40/40 passed |
| Test suites | 3/3 passed |
| Failed automated tests | 0 |
| Android application bundling | Successful |
| Physical Android application launch | Successful |

Automated test success rate: 100%.

### Manual Testing

Manual testing included:

- Application navigation
- Volunteer profile switching
- Shift booking
- Shift cancellation
- Shift reassignment
- Swap requests
- Medication restrictions
- Driver restrictions
- Large text mode
- Cat care information

The application was also transferred to a new GitHub repository and tested again successfully. All 40 automated tests passed after the transfer.

## 13. Application Screenshots

Application screenshots are available in the following directory:

[View application screenshots](docs/screenshots/)

These screenshots demonstrate the application interface, volunteer profiles, scheduling features and large text layouts.

The screenshots in this folder are development browser renders.

## 14. Current Limitations

PawShift is a functional student prototype rather than a production application.

The current limitations include:

- No backend or database.
- No real user authentication.
- Hard-coded demonstration data.
- One fixed sample week.
- Data resets when the application reloads.
- Changes are not shared between different devices.
- No real-time notifications.
- English language only.
- No iPhone testing or formal accessibility audit.

## 15. Future Improvements

Possible future improvements include:

- Database integration
- Secure user authentication
- Real-time data synchronisation
- Push notifications
- Calendar integration
- Multiple language support
- Volunteer availability management
- Recurring shift scheduling
- Further accessibility testing

## 16. Learning Outcomes

Through this project, I improved my understanding of:

- User-centred product design
- Mobile application development
- Application requirements
- User interface design
- JavaScript and React Native
- Scheduling and validation logic
- Software testing and debugging
- GitHub repository management
- Technical documentation

The project also helped me understand the importance of testing an application with different user profiles and identifying problems before final delivery.

## 17. Conclusion

PawShift demonstrates how a mobile application can help cat shelters organise volunteer schedules, manage shift assignments and provide important cat care information.

The application provides three functional screens, five demonstration user profiles and scheduling rules that prevent incorrect bookings.

The prototype has been successfully launched on an Android device, and all 40 automated tests have passed.

This project provides a foundation for developing a more complete volunteer management system in the future.

---

**Project:** PawShift

**Course:** Product Design and Development

**Institution:** Savonia University of Applied Sciences

**Year:** 2026

**Status:** Working Prototype


   
