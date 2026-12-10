/**
 * ShiftStatusText.js
 * ------------------------------------------------------------------
 * Shows a shift's status as one line of plain text, e.g.
 *     ○ 1 place open · ⇄ Swap requested · Your shift
 *
 * This replaces the earlier coloured "pill" badges. A line of words is
 * calmer, takes less space and is read naturally by screen readers.
 * Each part starts with a SYMBOL and uses WORDS, so the status is
 * understandable without colour:
 *   ○  open place(s)       (amber text)
 *   ✓  full                (muted text)
 *   ⇄  swap requested      (charcoal text)
 *
 * The status itself still comes from getShiftStatuses() in
 * bookingRules.js — this component only decides how to display it.
 */

import React from 'react';
import AppText from './AppText';
import { colors } from '../theme';
import { freePlaces, getShiftStatuses, isOnShift } from '../logic/bookingRules';

/** Build the list of { text, color, bold } parts for one shift. */
export function getStatusParts(shift, swapRequests, currentUserId) {
  const parts = [];
  getShiftStatuses(shift, swapRequests).forEach((status) => {
    if (status.key === 'open') {
      const free = freePlaces(shift);
      parts.push({ text: `○ ${free} ${free === 1 ? 'place' : 'places'} open`, color: colors.amberText, bold: true });
    } else if (status.key === 'assigned') {
      parts.push({ text: '✓ Full', color: colors.textMuted, bold: false });
    } else if (status.key === 'swap') {
      parts.push({ text: '⇄ Swap requested', color: colors.text, bold: true });
    }
  });
  if (currentUserId && isOnShift(shift, currentUserId)) {
    parts.push({ text: 'Your shift', color: colors.green, bold: true });
  }
  return parts;
}

export default function ShiftStatusText({ shift, swapRequests, currentUserId, testID, variant = 'small' }) {
  const parts = getStatusParts(shift, swapRequests, currentUserId);
  return (
    <AppText testID={testID} variant={variant} accessibilityLabel={`Status: ${parts.map((p) => p.text).join(', ')}`}>
      {parts.map((p, i) => (
        <AppText key={p.text} variant={variant} bold={p.bold} color={p.color}>
          {i > 0 ? '  ·  ' : ''}
          {p.text}
        </AppText>
      ))}
    </AppText>
  );
}
