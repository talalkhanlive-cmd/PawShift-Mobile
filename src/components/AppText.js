/**
 * AppText.js
 * ------------------------------------------------------------------
 * The ONLY text component used in PawShift screens.
 *
 * Why a custom component?
 *  - Every text uses the same readable colours and sizes.
 *  - It reads the in-app "Large text" setting from React Context and
 *    multiplies the font size. (System font scaling from the phone's
 *    accessibility settings is ALSO applied automatically by React
 *    Native, because we never set allowFontScaling={false}.)
 *  - No custom font is loaded: the platform's own system font is used
 *    (San Francisco on iPhone, Roboto on Android), which is the most
 *    readable choice and needs no extra dependency.
 *
 * Usage: <AppText variant="heading" bold>Hello</AppText>
 *   variant: 'small' | 'body' | 'heading' | 'title'
 *   bold:    true → semibold weight (600), the usual native emphasis
 */

import React, { createContext, useContext } from 'react';
import { Text } from 'react-native';
import { colors, fontSizes } from '../theme';

// Holds the current text multiplier (1 = normal, 1.25 = large text).
// App.js wraps the whole app in <TextScaleContext.Provider value={...}>.
export const TextScaleContext = createContext(1);

export default function AppText({ variant = 'body', bold = false, color = colors.text, style, children, ...rest }) {
  const scale = useContext(TextScaleContext);
  return (
    <Text
      style={[{ fontSize: Math.round(fontSizes[variant] * scale), color, fontWeight: bold ? '600' : '400' }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}
