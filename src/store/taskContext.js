// Task Context - Global State Management
// Uses Context API + useReducer for managing app-wide state
// Provides: tasks, categories, auth state, filters, etc.

import React, { createContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCurrentUser } from '../api/authService';

// Create the context
export const TaskContext = createContext();

// Initial state
const initialState = {
  // Authentication
  user: null,
  isLoading: true,
  
  // Tasks and Categories
  tasks: [],
  categories: [],
  
  // UI State
  selectedTaskId: null,
  selectedFilter: 'all', // 'all', 'todo', 'in-progress', 'done'
  selectedCategory: null,
  
  // Async operations
  isLoadingTasks: false,
  isLoadingCategories: false,
  error: null,
  successMessage: null,
};

// Action types
export const ACTIONS = {
  // Auth actions
  SET_USER: 'SET_USER',
  SET_LOADING: 'SET_LOADING',
  LOGOUT_USER: 'LOGOUT_USER',
  
  // Task actions
  SET_TASKS: 'SET_TASKS',
  ADD_TASK: 'ADD_TASK',
  UPDATE_TASK_STATE: 'UPDATE_TASK_STATE',
  DELETE_TASK: 'DELETE_TASK',
  SET_LOADING_TASKS: 'SET_LOADING_TASKS',
  
  // Category actions
  SET_CATEGORIES: 'SET_CATEGORIES',
  ADD_CATEGORY: 'ADD_CATEGORY',
  UPDATE_CATEGORY_STATE: 'UPDATE_CATEGORY_STATE',
  DELETE_CATEGORY_STATE: 'DELETE_CATEGORY_STATE',
  SET_LOADING_CATEGORIES: 'SET_LOADING_CATEGORIES',
  
  // UI actions
  SET_SELECTED_TASK: 'SET_SELECTED_TASK',
  SET_FILTER: 'SET_FILTER',
  SET_SELECTED_CATEGORY: 'SET_SELECTED_CATEGORY',
  
  // Error/Success messages
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_SUCCESS_MESSAGE: 'SET_SUCCESS_MESSAGE',
  CLEAR_SUCCESS_MESSAGE: 'CLEAR_SUCCESS_MESSAGE',
};

/**
 * Reducer function to handle state updates
 */
function taskReducer(state, action) {
  switch (action.type) {
    // Auth reducers
    case ACTIONS.SET_USER:
      return { ...state, user: action.payload, isLoading: false };
    
    case ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };
    
    case ACTIONS.LOGOUT_USER:
      return { ...initialState, isLoading: false };
    
    // Task reducers
    case ACTIONS.SET_TASKS:
      return { ...state, tasks: action.payload };
    
    case ACTIONS.ADD_TASK:
      return { ...state, tasks: [action.payload, ...state.tasks] };
    
    case ACTIONS.UPDATE_TASK_STATE:
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? { ...task, ...action.payload } : task
        ),
      };
    
    case ACTIONS.DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
      };
    
    case ACTIONS.SET_LOADING_TASKS:
      return { ...state, isLoadingTasks: action.payload };
    
    // Category reducers
    case ACTIONS.SET_CATEGORIES:
      return { ...state, categories: action.payload };
    
    case ACTIONS.ADD_CATEGORY:
      return { ...state, categories: [...state.categories, action.payload] };
    
    case ACTIONS.UPDATE_CATEGORY_STATE:
      return {
        ...state,
        categories: state.categories.map(cat =>
          cat.id === action.payload.id ? { ...cat, ...action.payload } : cat
        ),
      };
    
    case ACTIONS.DELETE_CATEGORY_STATE:
      return {
        ...state,
        categories: state.categories.filter(cat => cat.id !== action.payload),
      };
    
    case ACTIONS.SET_LOADING_CATEGORIES:
      return { ...state, isLoadingCategories: action.payload };
    
    // UI reducers
    case ACTIONS.SET_SELECTED_TASK:
      return { ...state, selectedTaskId: action.payload };
    
    case ACTIONS.SET_FILTER:
      return { ...state, selectedFilter: action.payload };
    
    case ACTIONS.SET_SELECTED_CATEGORY:
      return { ...state, selectedCategory: action.payload };
    
    // Error/Success reducers
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload };
    
    case ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    
    case ACTIONS.SET_SUCCESS_MESSAGE:
      return { ...state, successMessage: action.payload };
    
    case ACTIONS.CLEAR_SUCCESS_MESSAGE:
      return { ...state, successMessage: null };
    
    default:
      return state;
  }
}

/**
 * TaskProvider Component
 * Wraps the app with global state management
 */
export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // Initialize auth on app start
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check for stored user
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          dispatch({ type: ACTIONS.SET_USER, payload: parsedUser });
        } else {
          // Check if user is logged in via Firebase
          const currentUser = getCurrentUser();
          if (currentUser) {
            const userData = {
              uid: currentUser.uid,
              email: currentUser.email,
            };
            dispatch({ type: ACTIONS.SET_USER, payload: userData });
            await AsyncStorage.setItem('user', JSON.stringify(userData));
          } else {
            dispatch({ type: ACTIONS.SET_LOADING, payload: false });
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      }
    };

    initializeAuth();
  }, []);

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}
