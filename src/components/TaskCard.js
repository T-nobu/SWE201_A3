// TaskCard Component - Displays individual task in list
// Shows task title, category, status, and due date

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { COLORS, TASK_STATUS_DISPLAY } from '../utils/constants';

const TaskCard = ({ 
  task, 
  category,
  onPress, 
  onDelete,
  onStatusChange
}) => {
  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Delete',
          onPress: () => onDelete?.(task.id),
          style: 'destructive',
        },
      ]
    );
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

  const getDueDateColor = () => {
    if (!task.dueDate) return COLORS.gray;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    
    if (dueDate < today) return COLORS.danger;
    if (dueDate.getTime() === today.getTime()) return COLORS.warning;
    return COLORS.gray;
  };

  const statusColors = getStatusColor(task.status);
  const dueDateColor = getDueDateColor();

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress?.(task.id)}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>{task.title}</Text>
        <TouchableOpacity 
          style={styles.deleteButton} 
          onPress={handleDelete}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.deleteButtonText}>⋯</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {category && (
          <View 
            style={[
              styles.categoryBadge, 
              { backgroundColor: category.color || COLORS.grayLight }
            ]}
          >
            <Text style={styles.categoryText}>{category.name}</Text>
          </View>
        )}
        
        <View style={[styles.statusBadge, statusColors]}>
          <Text style={[styles.statusText, { color: statusColors.color }]}>
            {TASK_STATUS_DISPLAY[task.status] || task.status}
          </Text>
        </View>
      </View>

      {task.dueDate && (
        <Text style={[styles.dueDate, { color: dueDateColor }]}>
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </Text>
      )}

      {task.description && (
        <Text style={styles.description} numberOfLines={2}>
          {task.description}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
  },
  deleteButtonText: {
    fontSize: 20,
    color: COLORS.gray,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.dark,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dueDate: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 4,
    lineHeight: 18,
  },
});

export default TaskCard;
