import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, TouchableOpacity } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';

import { styles } from '../utils/styles';
import MessageBubble from '../components/ChatBubble';
import MessageInput from '../components/MessageInput';
import TypingIndicator from '../components/TypingIndicator';

const STORAGE_KEY = 'realtimechat_username';

export default function ChatScreen() {
  const [username, setUsername] = useState('');
  const usernameRef = useRef('');

  useEffect(() => {
    usernameRef.current = username;
  }, [username]);

  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState(null);
  const [socketState, setSocketState] = useState('Connecting');

  const rawApiBase = process.env.EXPO_PUBLIC_API_URL;

  const normalizedApiBase = useMemo(() => {
    if (typeof rawApiBase !== 'string') return '';
    const trimmed = rawApiBase.trim();
    if (!trimmed) return '';
    // Remove trailing slash to avoid fetch/sock issues.
    return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
  }, [rawApiBase]);

  const isValidUrl = (url) => {
    if (!url) return false;
    return /^https?:\/\//i.test(url);
  };

  const socketUrl = normalizedApiBase; // same host (normalized)

  useEffect(() => {
    if (!normalizedApiBase) {
      setError('Missing EXPO_PUBLIC_API_URL. Set it to http://<PC-IP>:5000');
      return;
    }

    if (!isValidUrl(normalizedApiBase)) {
      setError('Invalid EXPO_PUBLIC_API_URL. It must start with http:// or https://');
      return;
    }

    // Clear any previous error once the URL becomes valid.
    setError(null);
  }, [normalizedApiBase]);

  const socket = useMemo(() => {
    if (!socketUrl) return null;

    return io(socketUrl, {
      transports: ['polling', 'websocket'],
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 20000,
    });
  }, [socketUrl]);

  const listRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const u = await AsyncStorage.getItem(STORAGE_KEY);
        if (!u) return;
        setUsername(u);
      } catch (e) {
        setError('Failed to load username');
      }
    })();
  }, []);

  useEffect(() => {
    if (!normalizedApiBase) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${normalizedApiBase}/api/messages`);
        const data = await res.json();

        if (cancelled) return;


        // Backend returns: { ok: true, data: [...] } or { ok:false, error:{...} }
        if (!res.ok || data?.ok === false) {
          const msg = data?.error?.message || data?.error || 'Failed to load chat history';
          setError(msg);
          setMessages([]);
          return;
        }

        const payload = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
        setMessages(payload);
      } catch (e) {
        if (!cancelled) setError('Failed to load chat history');
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [normalizedApiBase]);

  const [typingUser, setTypingUser] = useState(null);

  useEffect(() => {
    console.log('ChatScreen startup. normalizedApiBase:', normalizedApiBase, 'socketUrl:', socketUrl);
  }, [normalizedApiBase, socketUrl]);

  useEffect(() => {
    if (!socket) return;

    console.log('Socket events setup. normalizedApiBase:', normalizedApiBase, 'socketUrl:', socketUrl);

    const handleConnect = () => {
      console.log('Socket connected');
      setSocketState('Connected');
    };

    const handleReconnectAttempt = () => {
      console.log('Socket reconnect_attempt');
      setSocketState('Reconnecting');
    };

    const handleDisconnect = () => {
      console.log('Socket disconnected');
      setSocketState('Disconnected');
    };

    const handleNewMessage = (msg) => {
      setMessages((prev) => {
        const next = [...prev, msg];
        return next.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      });
      requestAnimationFrame(() => {
        listRef.current?.scrollToEnd({ animated: true });
      });
    };

    const handleTyping = ({ username: who } = {}) => {
      const me = usernameRef.current;
      if (who && who !== me) setTypingUser(who);
    };

    const handleStopTyping = ({ username: who } = {}) => {
      const me = usernameRef.current;
      if (who && who !== me) setTypingUser(null);
    };

    socket.on('connect', handleConnect);
    socket.on('reconnect_attempt', handleReconnectAttempt);
    socket.on('disconnect', handleDisconnect);

    socket.on('new_message', handleNewMessage);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);

    socket.on('connect_error', (err) => {
      console.log('Socket connect error:', err?.message);
      console.log(err);
      setSocketState('Reconnecting');
      setError(err?.message || 'Socket connection error');
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('reconnect_attempt', handleReconnectAttempt);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error');

      socket.off('new_message', handleNewMessage);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
    };
  }, [socket]);

  const handleSend = async (text) => {
    if (!socket) return;

    socket.emit('send_message', { username, message: text }, (ack) => {
      if (!ack?.ok) {
        setError(ack?.error?.message || ack?.error || 'Failed to send message');
        return;
      }
      // success: message will arrive via new_message broadcast
    });
  };

  const handleTyping = (isTyping) => {
    if (!socket) return;

    if (isTyping) {
      socket.emit('typing', { username });
    } else {
      socket.emit('stop_typing', { username });
    }
  };

  const renderItem = ({ item }) => <MessageBubble message={item} currentUsername={username} />;

  if (!username) {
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
      <View style={styles.chatHeader}>
        <Text style={styles.chatHeaderTitle}>Live Chat</Text>
        <Text style={styles.chatHeaderSubtitle}>Signed in as {username}</Text>
        <Text style={styles.chatHeaderSubtitle}>Socket: {socketState}</Text>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loadingHistory ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => String(item._id || Math.random())}
          renderItem={renderItem}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      {typingUser ? <TypingIndicator username={typingUser} /> : <View style={{ height: 24 }} />}

      <MessageInput onSend={handleSend} onTyping={handleTyping} />

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={async () => {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setUsername('');
        }}
      >
        <Text style={styles.logoutButtonText}>Clear Username</Text>
      </TouchableOpacity>

    </KeyboardAvoidingView>
  );
}





