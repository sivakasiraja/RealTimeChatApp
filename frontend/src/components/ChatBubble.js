import React from 'react';
import { View, Text } from 'react-native';

import { styles } from '../utils/styles';

function formatTimestamp(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function MessageBubble({ message, currentUsername }) {
  const username = message?.username || 'user';
  const text = message?.message || '';
  const time = formatTimestamp(message?.timestamp);

  const isMe = Boolean(currentUsername) && username === currentUsername;

  return (
    <View style={[styles.bubbleRow, isMe ? styles.bubbleRowMe : styles.bubbleRowOther]}>
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
        <Text style={[styles.bubbleText, isMe ? styles.bubbleTextMe : styles.bubbleTextOther]}>
          {text}
        </Text>
        <Text style={styles.bubbleMeta}>
          {username} · {time}
        </Text>
      </View>
    </View>
  );
}



