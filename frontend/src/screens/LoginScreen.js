import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { styles } from '../utils/styles';

const STORAGE_KEY = 'realtimechat_username';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const existing = await AsyncStorage.getItem(STORAGE_KEY);
        if (existing && existing.trim().length > 0) {
          navigation.reset({ index: 0, routes: [{ name: 'Chat' }] });
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [navigation]);

  const onSubmit = async () => {
    const u = username.trim();
    if (!u) return;

    await AsyncStorage.setItem(STORAGE_KEY, u);
    navigation.reset({ index: 0, routes: [{ name: 'Chat' }] });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Text style={styles.title}>Chat Login</Text>
      <Text style={styles.subtitle}>Choose a username to continue</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Username</Text>
        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="e.g., John"
          placeholderTextColor="#6B7C93"
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={onSubmit}>
          <Text style={styles.primaryButtonText}>Enter Chat</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

