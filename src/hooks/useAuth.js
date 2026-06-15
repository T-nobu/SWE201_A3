// useAuth Hook - Custom hook for authentication operations
// Handles sign up, sign in, sign out, and auth state

import { useContext, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskContext, ACTIONS } from '../store/taskContext';
import * as authService from '../api/authService';

/**
 * Custom hook for authentication
 * @returns {Object} Auth state and methods
 */
export const useAuth = () => {
  const { state, dispatch } = useContext(TaskContext);

  const signUp = useCallback(async (email, password) => {
    try {
      const user = await authService.signUp(email, password);
      dispatch({ type: ACTIONS.SET_USER, payload: user });
      await AsyncStorage.setItem('user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      const errorMessage = error.message || 'Failed to sign up';
      dispatch({ type: ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const signIn = useCallback(async (email, password) => {
    try {
      const user = await authService.signIn(email, password);
      dispatch({ type: ACTIONS.SET_USER, payload: user });
      await AsyncStorage.setItem('user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      const errorMessage = error.message || 'Failed to sign in';
      dispatch({ type: ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  const logOut = useCallback(async () => {
    try {
      await authService.logOut();
      dispatch({ type: ACTIONS.LOGOUT_USER });
      await AsyncStorage.removeItem('user');
      return { success: true };
    } catch (error) {
      const errorMessage = 'Failed to sign out';
      dispatch({ type: ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  }, [dispatch]);

  return {
    user: state.user,
    isAuthenticated: !!state.user,
    isLoading: state.isLoading,
    error: state.error,
    signUp,
    signIn,
    logOut,
  };
};
