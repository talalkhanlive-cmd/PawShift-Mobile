/**
 * App.js — root of the PawShift prototype
 * ------------------------------------------------------------------
 * Responsibilities:
 *   1. Hold ALL app data in React state (no backend, no database).
 *      Data resets to the sample data in src/data/ when the app reloads.
 *   2. Decide which of the THREE screens is visible (simple tab
 *      navigation with useState — no navigation library needed).
 *   3. Pass data and callback functions down to the screens.
 *
 * State overview:
 *   currentUserId   which demo profile is "logged in"
 *   bookingState    { shifts, swapRequests } — changed only through the
 *                   rule functions in src/logic/bookingRules.js
 *   activeTab       'schedule' | 'details' | 'cats'
 *   selectedShiftId shift shown on the details screen
 *   filter          'all' | 'open' | 'mine' (kept when switching tabs)
 *   largeText       in-app large text switch
 */

import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import AppHeader from './src/components/AppHeader';
import TabBar from './src/components/TabBar';
import { TextScaleContext } from './src/components/AppText';
import ScheduleScreen from './src/screens/ScheduleScreen';
import ShiftDetailsScreen from './src/screens/ShiftDetailsScreen';
import CatCareScreen from './src/screens/CatCareScreen';
import { initialShifts, initialSwapRequests } from './src/data/shifts';
import { getVolunteer } from './src/data/volunteers';
import { getBackTarget } from './src/logic/navigation';
import { colors, LARGE_TEXT_SCALE } from './src/theme';

// Title shown in the header for each tab.
const SCREEN_TITLES = {
  schedule: 'Weekly schedule',
  details: 'Shift details',
  cats: 'Cat care',
};

// SafeAreaProvider must wrap the part of the app that reads the
// "safe area" (space taken by the notch, status bar and home bar).
export default function App() {
  return (
    <SafeAreaProvider>
      <PawShiftApp />
    </SafeAreaProvider>
  );
}

function PawShiftApp() {
  const insets = useSafeAreaInsets();

  const [currentUserId, setCurrentUserId] = useState('v-coord');
  const [bookingState, setBookingState] = useState({
    shifts: initialShifts,
    swapRequests: initialSwapRequests,
  });
  const [activeTab, setActiveTab] = useState('schedule');
  const [selectedShiftId, setSelectedShiftId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [largeText, setLargeText] = useState(false);

  const currentUser = getVolunteer(currentUserId);

  /** Switch demo profile. Applies the profile's display preferences. */
  function selectUser(id) {
    const user = getVolunteer(id);
    setCurrentUserId(id);
    // The retired volunteer gets large text and only "My shifts" for
    // simpler use; other profiles start with normal text and all shifts.
    setLargeText(Boolean(user.prefersLargeText));
    setFilter(user.role === 'retired' ? 'mine' : 'all');
  }

  /** Open a shift on the details screen. */
  function openShift(shiftId) {
    setSelectedShiftId(shiftId);
    setActiveTab('details');
  }

  // Android hardware "back" button / back gesture. The rule itself is in
  // src/logic/navigation.js (unit-tested): Shift details and Cat care go
  // back to the Schedule; on the Schedule Android's default runs.
  // The listener is re-registered when the tab changes so it always sees
  // the current tab, and removed when the component unmounts.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const target = getBackTarget(activeTab);
      if (target) {
        setActiveTab(target);
        return true; // handled: do not leave the app
      }
      return false; // not handled: Android's default behaviour
    });
    return () => sub.remove();
  }, [activeTab]);

  /** Render the screen that belongs to the active tab. */
  function renderScreen() {
    if (activeTab === 'details') {
      return (
        <ShiftDetailsScreen
          // A new key → React creates a fresh screen (clears old messages).
          key={`${selectedShiftId}-${currentUserId}`}
          shiftId={selectedShiftId}
          state={bookingState}
          currentUser={currentUser}
          onStateChange={setBookingState}
          onGoToTab={setActiveTab}
        />
      );
    }
    if (activeTab === 'cats') {
      return <CatCareScreen shifts={bookingState.shifts} currentUser={currentUser} onOpenShift={openShift} />;
    }
    return (
      <ScheduleScreen
        shifts={bookingState.shifts}
        swapRequests={bookingState.swapRequests}
        currentUser={currentUser}
        filter={filter}
        onChangeFilter={setFilter}
        onSelectUser={selectUser}
        onOpenShift={openShift}
      />
    );
  }

  return (
    <TextScaleContext.Provider value={largeText ? LARGE_TEXT_SCALE : 1}>
      <View style={styles.root}>
        {/* Dark status-bar icons on the light header */}
        <StatusBar style="dark" />
        {/* Strip behind the status bar / notch, same colour as the header */}
        <View style={{ height: insets.top, backgroundColor: colors.background }} />
        <AppHeader
          screenTitle={SCREEN_TITLES[activeTab]}
          currentUser={currentUser}
          // The Schedule shows the profile in its own selector row.
          showProfile={activeTab !== 'schedule'}
          largeText={largeText}
          onToggleLargeText={setLargeText}
        />
        <View style={styles.screen}>{renderScreen()}</View>
        <TabBar activeTab={activeTab} onChange={setActiveTab} bottomInset={insets.bottom} />
      </View>
    </TextScaleContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1 },
});
