// TaskListScreen - Main screen showing all tasks
// Features: list view, filtering, search, CRUD actions

import React, { useContext, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { TaskContext, ACTIONS } from '../store/taskContext';
import { useTaskFetch, useCategoryFetch } from '../hooks/useTaskFetch';
import * as taskService from '../api/taskService';
import TaskCard from '../components/TaskCard';
import LoadingIndicator from '../components/LoadingIndicator';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import EmptyState from '../components/EmptyState';
import { COLORS, TASK_STATUS } from '../utils/constants';

const TaskListScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(TaskContext);
  const { tasks, loading, error, refetch } = useTaskFetch({ shouldFetch: true });
  const { categories } = useCategoryFetch();
  
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Refetch tasks when screen is focused
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskService.deleteTask(taskId);
      dispatch({ type: ACTIONS.DELETE_TASK, payload: taskId });
      dispatch({
        type: ACTIONS.SET_SUCCESS_MESSAGE,
        payload: 'Task deleted successfully!',
      });
      setTimeout(() => {
        dispatch({ type: ACTIONS.CLEAR_SUCCESS_MESSAGE });
      }, 3000);
    } catch (err) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: 'Failed to delete task. Please try again.',
      });
    }
  };

  const handleStatusChange = async (taskId, currentStatus) => {
    const statuses = [TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE];
    const currentIndex = statuses.indexOf(currentStatus);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    try {
      await taskService.updateTask(taskId, { status: nextStatus });
      dispatch({
        type: ACTIONS.UPDATE_TASK_STATE,
        payload: { id: taskId, status: nextStatus },
      });
      dispatch({
        type: ACTIONS.SET_SUCCESS_MESSAGE,
        payload: `Task marked as ${nextStatus}!`,
      });
      setTimeout(() => {
        dispatch({ type: ACTIONS.CLEAR_SUCCESS_MESSAGE });
      }, 3000);
    } catch (err) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: 'Failed to update task status.',
      });
    }
  };

  // Filter and search tasks
  let filteredTasks = tasks;

  if (selectedStatus !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.status === selectedStatus);
  }

  if (searchText.trim()) {
    const lowerSearchText = searchText.toLowerCase();
    filteredTasks = filteredTasks.filter(task =>
      task.title.toLowerCase().includes(lowerSearchText) ||
      (task.description && task.description.toLowerCase().includes(lowerSearchText))
    );
  }

  const getCategoryById = (categoryId) => {
    return categories.find(cat => cat.id === categoryId);
  };

  const renderTaskCard = ({ item }) => (
    <TaskCard
      task={item}
      category={getCategoryById(item.categoryId)}
      onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
      onDelete={handleDeleteTask}
      onStatusChange={handleStatusChange}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tasks</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('TaskForm', { isEdit: false })}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      {error && (
        <ErrorMessage
          message={error}
          onDismiss={() => dispatch({ type: ACTIONS.CLEAR_ERROR })}
        />
      )}

      {state.successMessage && (
        <SuccessMessage
          message={state.successMessage}
          onHide={() => dispatch({ type: ACTIONS.CLEAR_SUCCESS_MESSAGE })}
        />
      )}

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor={COLORS.gray}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Filter Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.filterContainer}
      >
        {['all', 'todo', 'in-progress', 'done'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterButton,
              selectedStatus === status && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedStatus(status)}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedStatus === status && styles.filterButtonTextActive,
              ]}
            >
              {status === 'all' ? 'All' : 
               status === 'todo' ? 'To Do' :
               status === 'in-progress' ? 'In Progress' : 'Done'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Task List */}
      {loading && !refreshing ? (
        <LoadingIndicator fullScreen />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title={searchText ? 'No tasks found' : 'No tasks yet'}
          message={
            searchText
              ? 'Try adjusting your search'
              : 'Create your first task to get started'
          }
          actionLabel="Create Task"
          onAction={() => navigation.navigate('TaskForm', { isEdit: false })}
          icon={searchText ? '🔍' : '✓'}
        />
      ) : (
        <FlatList
          data={filteredTasks}
          renderItem={renderTaskCard}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.dark,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  searchInput: {
    backgroundColor: COLORS.light,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.dark,
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.light,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.gray,
  },
  filterButtonTextActive: {
    color: COLORS.white,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});

export default TaskListScreen;
