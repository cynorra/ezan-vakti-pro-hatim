import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import i18n from '@/lib/i18n';

// Scripts whose letters join: letter spacing pulls the words apart.
const JOINED_SCRIPTS = /^(ar|fa|ur|hi|bn)/;

export function Text({ style, ...props }: TextProps) {
  const joined = JOINED_SCRIPTS.test(i18n.language || '');
  return <RNText {...props} style={joined ? [style, { letterSpacing: 0 }] : style} />;
}
