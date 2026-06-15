// SuccessMessage Component - Display success feedback to user
// Shows after successful CRUD operations

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../utils/constants';

const SuccessMessage = ({ message, duration = 3000, onHide }) => {
  const opacity = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          onHide?.();
        });
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [message, duration, onHide, opacity]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text style={styles.message}>✓ {message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 4,
    borderColor: COLORS.success,
    padding: 12,
    marginVertical: 8,
    borderRadius: 4,
  },
  message: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default SuccessMessage;
