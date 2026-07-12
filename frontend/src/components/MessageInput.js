import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';

import { styles } from '../utils/styles';

export default function MessageInput({ onSend, onTyping }) {
  const [text, setText] = useState('');
  const typingTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (typingTimer.current) clearTimeout(typingTimer.current);
    };
  }, []);

  const emitTyping = (isTyping) => {
    if (onTyping) onTyping(isTyping);
  };

  const handleChangeText = (t) => {
    setText(t);
    emitTyping(true);

    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      emitTyping(false);
    }, 700);
  };

  const handleSend = () => {
    const msg = text.trim();
    if (!msg) return;
    setText('');
    emitTyping(false);
    onSend?.(msg);
  };

  return (
    <View style={styles.inputBar}>
      <TextInput
        value={text}
        onChangeText={handleChangeText}
        placeholder="Type a message..."
        placeholderTextColor="#6B7C93"
        style={styles.input}
      />
      <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
        <Text style={styles.sendButtonText}>Send</Text>
      </TouchableOpacity>
    </View>
  );
}

