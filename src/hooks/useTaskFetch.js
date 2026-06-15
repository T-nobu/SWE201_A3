// useTaskFetch Hook - Custom hook for fetching tasks with error handling
// Handles loading states, retries, and error management

import { useContext, useEffect } from 'react';
import { TaskContext, ACTIONS } from '../store/taskContext';
import * as taskService from '../api/taskService';

/**
 * Custom hook for fetching tasks
 * @param {Object} options - Hook options
 * @param {boolean} options.shouldFetch - Whether to fetch tasks (default: true)
 * @param {number} options.retryCount - Number of retries on failure (default: 1)
 * @returns {Object} { tasks, loading, error, refetch }
 */
export const useTaskFetch = (options = {}) => {
  const { shouldFetch = true, retryCount = 1 } = options;
  const { state, dispatch } = useContext(TaskContext);

  const fetchTasks = async (retries = retryCount) => {
    if (!state.user?.uid) return;

    dispatch({ type: ACTIONS.SET_LOADING_TASKS, payload: true });
    try {
      const tasks = await taskService.fetchTasks(state.user.uid);
      dispatch({ type: ACTIONS.SET_TASKS, payload: tasks });
      dispatch({ type: ACTIONS.CLEAR_ERROR });
    } catch (error) {
      if (retries > 0) {
        // Retry after 1 second
        setTimeout(() => fetchTasks(retries - 1), 1000);
      } else {
        dispatch({
          type: ACTIONS.SET_ERROR,
          payload: 'Failed to load tasks. ' + (error.message || 'Please try again.'),
        });
      }
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING_TASKS, payload: false });
    }
  };

  useEffect(() => {
    if (shouldFetch) {
      fetchTasks();
    }
  }, [state.user?.uid, shouldFetch]);

  return {
    tasks: state.tasks,
    loading: state.isLoadingTasks,
    error: state.error,
    refetch: () => fetchTasks(),
  };
};

/**
 * Custom hook for fetching categories
 * @returns {Object} { categories, loading, error, refetch }
 */
export const useCategoryFetch = () => {
  const { state, dispatch } = useContext(TaskContext);

  const fetchCategories = async () => {
    if (!state.user?.uid) return;

    dispatch({ type: ACTIONS.SET_LOADING_CATEGORIES, payload: true });
    try {
      const categories = await taskService.fetchCategories(state.user.uid);
      dispatch({ type: ACTIONS.SET_CATEGORIES, payload: categories });
    } catch (error) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: 'Failed to load categories: ' + (error.message || ''),
      });
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING_CATEGORIES, payload: false });
    }
  };

  useEffect(() => {
    if (state.user?.uid) {
      fetchCategories();
    }
  }, [state.user?.uid]);

  return {
    categories: state.categories,
    loading: state.isLoadingCategories,
    error: state.error,
    refetch: fetchCategories,
  };
};
