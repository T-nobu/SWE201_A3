// Validation Utilities - Helper functions for input validation
// Used in forms and API calls

import { VALIDATION_RULES } from './constants';

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {string} Error message or empty string if valid
 */
export const validateEmail = (email) => {
  if (!email) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Invalid email format';
  return '';
};

/**
 * Validate password
 * @param {string} password - Password to validate
 * @returns {string} Error message or empty string if valid
 */
export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < VALIDATION_RULES.MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${VALIDATION_RULES.MIN_PASSWORD_LENGTH} characters`;
  }
  return '';
};

/**
 * Validate task title
 * @param {string} title - Task title to validate
 * @returns {string} Error message or empty string if valid
 */
export const validateTaskTitle = (title) => {
  if (!title || !title.trim()) return 'Title is required';
  if (title.length < VALIDATION_RULES.MIN_TASK_TITLE_LENGTH) {
    return `Title must be at least ${VALIDATION_RULES.MIN_TASK_TITLE_LENGTH} characters`;
  }
  if (title.length > VALIDATION_RULES.MAX_TASK_TITLE_LENGTH) {
    return `Title cannot exceed ${VALIDATION_RULES.MAX_TASK_TITLE_LENGTH} characters`;
  }
  return '';
};

/**
 * Validate task description
 * @param {string} description - Task description to validate
 * @returns {string} Error message or empty string if valid
 */
export const validateTaskDescription = (description) => {
  if (description && description.length > VALIDATION_RULES.MAX_TASK_DESCRIPTION_LENGTH) {
    return `Description cannot exceed ${VALIDATION_RULES.MAX_TASK_DESCRIPTION_LENGTH} characters`;
  }
  return '';
};

/**
 * Validate category name
 * @param {string} name - Category name to validate
 * @returns {string} Error message or empty string if valid
 */
export const validateCategoryName = (name) => {
  if (!name || !name.trim()) return 'Category name is required';
  if (name.length > VALIDATION_RULES.MAX_CATEGORY_NAME_LENGTH) {
    return `Name cannot exceed ${VALIDATION_RULES.MAX_CATEGORY_NAME_LENGTH} characters`;
  }
  return '';
};

/**
 * Validate due date
 * @param {Date} dueDate - Date to validate
 * @returns {string} Error message or empty string if valid
 */
export const validateDueDate = (dueDate) => {
  if (!dueDate) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (dueDate < today) {
    return 'Due date cannot be in the past';
  }
  return '';
};
