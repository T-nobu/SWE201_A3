// CategoryScreen - Manage task categories
// Features: list categories, add, edit, delete categories

import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { TaskContext, ACTIONS } from '../store/taskContext';
import { useCategoryFetch } from '../hooks/useTaskFetch';
import * as taskService from '../api/taskService';
import { COLORS, CATEGORY_COLORS } from '../utils/constants';
import LoadingIndicator from '../components/LoadingIndicator';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import EmptyState from '../components/EmptyState';

const CategoryScreen = () => {
  const { state, dispatch } = useContext(TaskContext);
  const { categories, loading, refetch } = useCategoryFetch();
  
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingId(category.id);
      setCategoryName(category.name);
      setSelectedColor(category.color);
    } else {
      setEditingId(null);
      setCategoryName('');
      setSelectedColor(CATEGORY_COLORS[0]);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!categoryName.trim()) {
      Alert.alert('Error', 'Category name is required');
      return;
    }

    setSubmitting(true);
    try {
      const categoryData = {
        name: categoryName.trim(),
        color: selectedColor,
        userId: state.user.uid,
      };

      if (editingId) {
        await taskService.updateCategory(editingId, categoryData);
        dispatch({
          type: ACTIONS.UPDATE_CATEGORY_STATE,
          payload: { id: editingId, ...categoryData },
        });
        dispatch({
          type: ACTIONS.SET_SUCCESS_MESSAGE,
          payload: 'Category updated successfully!',
        });
      } else {
        const newCategoryId = await taskService.createCategory(categoryData);
        dispatch({
          type: ACTIONS.ADD_CATEGORY,
          payload: {
            id: newCategoryId,
            ...categoryData,
          },
        });
        dispatch({
          type: ACTIONS.SET_SUCCESS_MESSAGE,
          payload: 'Category created successfully!',
        });
      }

      setTimeout(() => {
        dispatch({ type: ACTIONS.CLEAR_SUCCESS_MESSAGE });
      }, 3000);

      setShowModal(false);
    } catch (error) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: 'Failed to save category. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (categoryId, categoryName) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${categoryName}"? Associated tasks will not be affected.`,
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await taskService.deleteCategory(categoryId);
              dispatch({
                type: ACTIONS.DELETE_CATEGORY_STATE,
                payload: categoryId,
              });
              dispatch({
                type: ACTIONS.SET_SUCCESS_MESSAGE,
                payload: 'Category deleted successfully!',
              });
              setTimeout(() => {
                dispatch({ type: ACTIONS.CLEAR_SUCCESS_MESSAGE });
              }, 3000);
            } catch (error) {
              dispatch({
                type: ACTIONS.SET_ERROR,
                payload: 'Failed to delete category.',
              });
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderCategory = ({ item }) => (
    <View style={styles.categoryCard}>
      <View style={styles.categoryInfo}>
        <View
          style={[
            styles.colorDot,
            { backgroundColor: item.color },
          ]}
        />
        <Text style={styles.categoryName}>{item.name}</Text>
      </View>
      <View style={styles.categoryActions}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => handleOpenModal(item)}
        >
          <Text style={styles.editIcon}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => handleDelete(item.id, item.name)}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Categories</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => handleOpenModal()}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      {state.error && (
        <ErrorMessage
          message={state.error}
          onDismiss={() => dispatch({ type: ACTIONS.CLEAR_ERROR })}
        />
      )}

      {state.successMessage && (
        <SuccessMessage
          message={state.successMessage}
          onHide={() => dispatch({ type: ACTIONS.CLEAR_SUCCESS_MESSAGE })}
        />
      )}

      {/* Category List */}
      {loading ? (
        <LoadingIndicator fullScreen />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          message="Create a category to organize your tasks"
          actionLabel="Create Category"
          onAction={() => handleOpenModal()}
          icon="🏷️"
        />
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategory}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Add/Edit Category Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Category' : 'New Category'}
              </Text>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                disabled={submitting}
              >
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              {/* Category Name Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Work, Personal, Shopping"
                  placeholderTextColor={COLORS.gray}
                  value={categoryName}
                  onChangeText={setCategoryName}
                  editable={!submitting}
                />
              </View>

              {/* Color Picker */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Color</Text>
                <View style={styles.colorGrid}>
                  {CATEGORY_COLORS.map(color => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        selectedColor === color && styles.colorOptionSelected,
                      ]}
                      onPress={() => setSelectedColor(color)}
                      disabled={submitting}
                    >
                      {selectedColor === color && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Buttons */}
              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.buttonDisabled]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <LoadingIndicator size="small" color={COLORS.white} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {editingId ? 'Update Category' : 'Create Category'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowModal(false)}
                disabled={submitting}
              >
                <Text style={styles.cancelButton}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 8,
  },
  editIcon: {
    fontSize: 18,
  },
  deleteIcon: {
    fontSize: 18,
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
    maxHeight: '90%',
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
  closeButton: {
    fontSize: 24,
    color: COLORS.gray,
  },
  modalBody: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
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
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: COLORS.dark,
  },
  checkmark: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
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
});

export default CategoryScreen;
