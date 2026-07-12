import React from 'react';
import { View, Text } from 'react-native';

import { styles } from '../utils/styles';

export default function TypingIndicator({ username }) {
  if (!username) return null;
  return (
    <View style={styles.typingRow}>
      <Text style={styles.typingText}>{username} is typing...</Text>
    </View>
  );
}

