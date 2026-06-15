// ErrorMessage Component - Display error messages to user
// Shows validation errors, network errors, and server errors

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../utils/constants';

const ErrorMessage = ({ 
  message, 
  onDismiss, 
  type = 'error',
  showDismissButton = true 
}) => {
  if (!message) return null;

  const backgroundColor = 
    type === 'error' ? '#FFE5E5' :
    type === 'warning' ? '#FFF3E0' :
    '#E3F2FD';

  const borderColor = 
    type === 'error' ? COLORS.danger :
    type === 'warning' ? COLORS.warning :
    COLORS.primary;

  const textColor = 
    type === 'error' ? '#C62B1F' :
    type === 'warning' ? '#E65100' :
    '#0D47A1';

  return (
    <View style={[styles.container, { backgroundColor, borderColor }]}>
      <Text style={[styles.message, { color: textColor }]}>{message}</Text>
      {showDismissButton && onDismiss && (
        <TouchableOpacity onPress={onDismiss}>
          <Text style={[styles.dismissButton, { color: textColor }]}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderRadius: 4,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  dismissButton: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
});

export default ErrorMessage;
