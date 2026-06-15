// TaskDetailScreen - Displays full details of a single task
// Features: full view, edit button, status change, delete option

import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import { TaskContext, ACTIONS } from '../store/taskContext';
import { useCategoryFetch } from '../hooks/useTaskFetch';
import * as taskService from '../api/taskService';
import { COLORS, TASK_STATUS_DISPLAY, PRIORITY_DISPLAY } from '../utils/constants';
import LoadingIndicator from '../components/LoadingIndicator';
import ErrorMessage from '../components/ErrorMessage';

const TaskDetailScreen = ({ navigation, route }) => {
  const { taskId } = route.params;
  const { state, dispatch } = useContext(TaskContext);
  const { categories } = useCategoryFetch();
  
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const fetchedTask = await taskService.fetchTaskById(taskId);
        setTask(fetchedTask);
      } catch (error) {
        dispatch({
          type: ACTIONS.SET_ERROR,
          payload: 'Failed to load task details',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task? This action cannot be undone.',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await taskService.deleteTask(taskId);
              dispatch({ type: ACTIONS.DELETE_TASK, payload: taskId });
              dispatch({
                type: ACTIONS.SET_SUCCESS_MESSAGE,
                payload: 'Task deleted successfully!',
              });
              navigation.goBack();
            } catch (error) {
              dispatch({
                type: ACTIONS.SET_ERROR,
                payload: 'Failed to delete task',
              });
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleStatusChange = async () => {
    const statuses = ['todo', 'in-progress', 'done'];
    const currentIndex = statuses.indexOf(task.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    setUpdating(true);
    try {
      await taskService.updateTask(taskId, { status: nextStatus });
      setTask({ ...task, status: nextStatus });
      dispatch({
        type: ACTIONS.UPDATE_TASK_STATE,
        payload: { id: taskId, status: nextStatus },
      });
      dispatch({
        type: ACTIONS.SET_SUCCESS_MESSAGE,
        payload: `Task marked as ${nextStatus}!`,
      });
    } catch (error) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: 'Failed to update task status',
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Task: ${task.title}\n\n${task.description || 'No description'}\n\nStatus: ${TASK_STATUS_DISPLAY[task.status]}${task.dueDate ? `\nDue: ${new Date(task.dueDate).toLocaleDateString()}` : ''}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const getCategory = () => {
    return categories.find(cat => cat.id === task?.categoryId);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'todo':
        return { backgroundColor: '#E3F2FD', color: '#1976D2' };
      case 'in-progress':
        return { backgroundColor: '#FFF3E0', color: '#F57C00' };
      case 'done':
        return { backgroundColor: '#E8F5E9', color: '#388E3C' };
      default:
        return { backgroundColor: COLORS.light, color: COLORS.gray };
    }
  };

  if (loading) {
    return <LoadingIndicator fullScreen />;
  }

  if (!task) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Task not found</Text>
      </View>
    );
  }

  const category = getCategory();
  const statusColors = getStatusColor(task.status);

  return (
    <ScrollView style={styles.container}>
      {state.error && (
        <ErrorMessage
          message={state.error}
          onDismiss={() => dispatch({ type: ACTIONS.CLEAR_ERROR })}
        />
      )}

      <View style={styles.content}>
        {/* Title Section */}
        <View style={styles.header}>
          <Text style={styles.title}>{task.title}</Text>
        </View>

        {/* Category and Status */}
        <View style={styles.badgesContainer}>
          {category && (
            <View 
              style={[
                styles.badge, 
                { backgroundColor: category.color || COLORS.grayLight }
              ]}
            >
              <Text style={styles.badgeText}>{category.name}</Text>
            </View>
          )}
          <View style={[styles.badge, statusColors]}>
            <Text style={[styles.badgeText, { color: statusColors.color }]}>
              {TASK_STATUS_DISPLAY[task.status]}
            </Text>
          </View>
        </View>

        {/* Description */}
        {task.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.sectionContent}>{task.description}</Text>
          </View>
        )}

        {/* Due Date */}
        {task.dueDate && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Due Date</Text>
            <Text style={styles.sectionContent}>
              {new Date(task.dueDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
        )}

        {/* Priority */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority</Text>
          <Text style={styles.sectionContent}>
            {PRIORITY_DISPLAY[task.priority] || 'Not set'}
          </Text>
        </View>

        {/* Created Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Created</Text>
          <Text style={styles.sectionContent}>
            {new Date(task.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.statusButton, updating && styles.buttonDisabled]}
            onPress={handleStatusChange}
            disabled={updating}
          >
            {updating ? (
              <LoadingIndicator size="small" color={COLORS.primary} />
            ) : (
              <>
                <Text style={styles.statusButtonText}>Mark as</Text>
                <Text style={styles.statusButtonSubtext}>
                  {task.status === 'todo' ? 'In Progress' : 
                   task.status === 'in-progress' ? 'Done' : 'To Do'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={() => navigation.navigate('TaskForm', { isEdit: true, taskId })}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.shareButton]}
            onPress={handleShare}
          >
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>

        {/* Delete Button */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
        >
          <Text style={styles.deleteButtonText}>Delete Task</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.dark,
    lineHeight: 32,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  badge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.dark,
  },
  section: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionContent: {
    fontSize: 16,
    color: COLORS.dark,
    lineHeight: 24,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  statusButton: {
    backgroundColor: COLORS.primary,
  },
  statusButtonText: {
    color: COLORS.white,
    fontWeight: '500',
    fontSize: 12,
  },
  statusButtonSubtext: {
    color: COLORS.white,
    fontSize: 12,
    marginTop: 2,
  },
  editButton: {
    backgroundColor: COLORS.secondary,
  },
  editButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  shareButton: {
    backgroundColor: COLORS.light,
  },
  shareButtonText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: '#FFE5E5',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.dark,
    textAlign: 'center',
    marginTop: 20,
  },
});

export default TaskDetailScreen;
