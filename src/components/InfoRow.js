/**
 * InfoRow.js
 * ------------------------------------------------------------------
 * One "label : value" line, like a row in a reference table:
 *
 *     Carrier       No. 3
 *     Clinic        Demo Paws Veterinary Clinic
 *
 * The label column has a fixed minimum width so values line up. When
 * the screen is narrow or the text is very large, the row WRAPS and
 * the value moves under its label instead of being squeezed or cut.
 *
 * Props: label, value (string or element), valueColor, bold, testID
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import AppText from './AppText';
import { colors, spacing } from '../theme';

export default function InfoRow({ label, value, valueColor = colors.text, bold = false, testID }) {
  return (
    <View
      style={styles.row}
      testID={testID}
      accessible
      accessibilityLabel={`${label}: ${typeof value === 'string' ? value : ''}`}
    >
      <AppText variant="small" color={colors.textMuted} style={styles.label}>
        {label}
      </AppText>
      <AppText color={valueColor} bold={bold} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', paddingVertical: 3 },
  label: { width: 112, marginRight: spacing.s },
  // flexBasis 150: if less than ~150dp is left beside the label, the
  // value wraps onto its own line below the label.
  value: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
});
