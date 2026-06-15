// TaskFormScreen - Form for creating and editing tasks
// Features: title, description, due date, category, status, priority

import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { TaskContext, ACTIONS } from '../store/taskContext';
import { useForm } from '../hooks/useForm';
import { useCategoryFetch } from '../hooks/useTaskFetch';
import * as taskService from '../api/taskService';
import * as validation from '../utils/validation';
import { COLORS, TASK_STATUS, TASK_STATUS_DISPLAY, PRIORITY_DISPLAY, PRIORITY_LEVELS } from '../utils/constants';
import LoadingIndicator from '../components/LoadingIndicator';
import ErrorMessage from '../components/ErrorMessage';

const TaskFormScreen = ({ navigation, route }) => {
  const { state, dispatch } = useContext(TaskContext);
  const { categories } = useCategoryFetch();
  const isEdit = route.params?.isEdit || false;
  const taskId = route.params?.taskId;
  
  const [existingTask, setExistingTask] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);

  useEffect(() => {
    if (isEdit && taskId) {
      const fetchTask = async () => {
        try {
          const task = await taskService.fetchTaskById(taskId);
          setExistingTask(task);
          form.setValues({
            title: task.title,
            description: task.description || '',
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            categoryId: task.categoryId || '',
            status: task.status || TASK_STATUS.TODO,
            priority: task.priority || PRIORITY_LEVELS.MEDIUM,
          });
        } catch (error) {
          Alert.alert('Error', 'Failed to load task');
          navigation.goBack();
        } finally {
          setLoading(false);
        }
      };
      fetchTask();
    }
  }, [isEdit, taskId]);

  const validators = {
    title: (value) => validation.validateTaskTitle(value),
    description: (value) => validation.validateTaskDescription(value),
    dueDate: (value) => validation.validateDueDate(value),
  };

  const form = useForm(
    {
      title: '',
      description: '',
      dueDate: null,
      categoryId: '',
      status: TASK_STATUS.TODO,
      priority: PRIORITY_LEVELS.MEDIUM,
    },
    async (values) => {
      setSubmitting(true);
      try {
        const taskData = {
          ...values,
          userId: state.user.uid,
        };

        if (isEdit) {
          await taskService.updateTask(taskId, taskData);
          dispatch({
            type: ACTIONS.UPDATE_TASK_STATE,
            payload: { id: taskId, ...taskData },
          });
          dispatch({
            type: ACTIONS.SET_SUCCESS_MESSAGE,
            payload: 'Task updated successfully!',
          });
        } else {
          const newTaskId = await taskService.createTask(taskData);
          dispatch({
            type: ACTIONS.ADD_TASK,
            payload: {
              id: newTaskId,
              ...taskData,
              createdAt: new Date(),
            },
          });
          dispatch({
            type: ACTIONS.SET_SUCCESS_MESSAGE,
            payload: 'Task created successfully!',
          });
        }

        setTimeout(() => {
          navigation.goBack();
        }, 500);
      } catch (error) {
        dispatch({
          type: ACTIONS.SET_ERROR,
          payload: 'Failed to save task. Please try again.',
        });
      } finally {
        setSubmitting(false);
      }
    },
    validators
  );

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      form.setFieldValue('dueDate', selectedDate);
    }
  };

  const getSelectedCategory = () => {
    return categories.find(cat => cat.id === form.values.categoryId);
  };

  if (loading) {
    return <LoadingIndicator fullScreen />;
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {isEdit ? 'Edit Task' : 'Create Task'}
          </Text>
        </View>

        {state.error && (
          <ErrorMessage
            message={state.error}
            onDismiss={() => dispatch({ type: ACTIONS.CLEAR_ERROR })}
          />
        )}

        <View style={styles.form}>
          {/* Title Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={[
                styles.input,
                form.errors.title && styles.inputError,
              ]}
              placeholder="Enter task title"
              placeholderTextColor={COLORS.gray}
              value={form.values.title}
              onChangeText={(text) => form.setFieldValue('title', text)}
              onBlur={() => form.setFieldTouched('title')}
              editable={!submitting}
            />
            {form.touched.title && form.errors.title && (
              <Text style={styles.errorText}>{form.errors.title}</Text>
            )}
          </View>

          {/* Description Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[
                styles.textarea,
                form.errors.description && styles.inputError,
              ]}
              placeholder="Enter task description (optional)"
              placeholderTextColor={COLORS.gray}
              value={form.values.description}
              onChangeText={(text) => form.setFieldValue('description', text)}
              onBlur={() => form.setFieldTouched('description')}
              multiline
              numberOfLines={4}
              editable={!submitting}
            />
            {form.touched.description && form.errors.description && (
              <Text style={styles.errorText}>{form.errors.description}</Text>
            )}
          </View>

          {/* Category Picker */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Category</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowCategoryPicker(true)}
              disabled={submitting}
            >
              <Text style={styles.pickerButtonText}>
                {getSelectedCategory()?.name || 'Select category...'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Status Picker */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Status</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowStatusPicker(true)}
              disabled={submitting}
            >
              <Text style={styles.pickerButtonText}>
                {TASK_STATUS_DISPLAY[form.values.status]}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Priority Picker */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Priority</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowPriorityPicker(true)}
              disabled={submitting}
            >
              <Text style={styles.pickerButtonText}>
                {PRIORITY_DISPLAY[form.values.priority]}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Due Date Picker */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Due Date</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowDatePicker(true)}
              disabled={submitting}
            >
              <Text style={styles.pickerButtonText}>
                {form.values.dueDate 
                  ? form.values.dueDate.toLocaleDateString() 
                  : 'Select due date...'}
              </Text>
            </TouchableOpacity>
            {form.touched.dueDate && form.errors.dueDate && (
              <Text style={styles.errorText}>{form.errors.dueDate}</Text>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.buttonDisabled]}
            onPress={form.handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <LoadingIndicator size="small" color={COLORS.white} />
            ) : (
              <Text style={styles.submitButtonText}>
                {isEdit ? 'Update Task' : 'Create Task'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            disabled={submitting}
          >
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={form.values.dueDate || new Date()}
          mode="date"
          display="spinner"
          onChange={handleDateChange}
        />
      )}

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        transparent
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                <Text style={styles.modalCloseButton}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryOption}
                  onPress={() => {
                    form.setFieldValue('categoryId', category.id);
                    setShowCategoryPicker(false);
                  }}
                >
                  <View
                    style={[
                      styles.categoryDot,
                      { backgroundColor: category.color },
                    ]}
                  />
                  <Text style={styles.optionText}>{category.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Status Picker Modal */}
      <Modal
        visible={showStatusPicker}
        transparent
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Status</Text>
              <TouchableOpacity onPress={() => setShowStatusPicker(false)}>
                <Text style={styles.modalCloseButton}>✕</Text>
              </TouchableOpacity>
            </View>
            {Object.entries(TASK_STATUS_DISPLAY).map(([key, value]) => (
              <TouchableOpacity
                key={key}
                style={styles.option}
                onPress={() => {
                  form.setFieldValue('status', key);
                  setShowStatusPicker(false);
                }}
              >
                <Text style={styles.optionText}>{value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Priority Picker Modal */}
      <Modal
        visible={showPriorityPicker}
        transparent
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Priority</Text>
              <TouchableOpacity onPress={() => setShowPriorityPicker(false)}>
                <Text style={styles.modalCloseButton}>✕</Text>
              </TouchableOpacity>
            </View>
            {Object.entries(PRIORITY_DISPLAY).map(([key, value]) => (
              <TouchableOpacity
                key={key}
                style={styles.option}
                onPress={() => {
                  form.setFieldValue('priority', key);
                  setShowPriorityPicker(false);
                }}
              >
                <Text style={styles.optionText}>{value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
    marginTop: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.dark,
  },
  form: {
    gap: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.dark,
  },
  textarea: {
    borderWidth: 1,
    borderColor: COLORS.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.dark,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: COLORS.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: COLORS.light,
  },
  pickerButtonText: {
    fontSize: 14,
    color: COLORS.dark,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
  },
  modalCloseButton: {
    fontSize: 24,
    color: COLORS.gray,
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  optionText: {
    fontSize: 14,
    color: COLORS.dark,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
});

export default TaskFormScreen;
