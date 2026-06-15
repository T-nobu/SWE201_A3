// Constants - App-wide constants for colors, status values, etc.

export const COLORS = {
  primary: '#007AFF',
  secondary: '#5AC8FA',
  success: '#34C759',
  danger: '#FF3B30',
  warning: '#FF9500',
  light: '#F2F2F7',
  dark: '#1C1C1E',
  white: '#FFFFFF',
  gray: '#8E8E93',
  grayLight: '#ECECF0',
};

export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
};

export const TASK_STATUS_DISPLAY = {
  [TASK_STATUS.TODO]: 'To Do',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.DONE]: 'Done',
};

export const CATEGORY_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FFEAA7',
  '#DDA15E',
  '#BC6C25',
  '#9D84B7',
  '#FFB347',
  '#87CEEB',
];

export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const PRIORITY_DISPLAY = {
  [PRIORITY_LEVELS.LOW]: 'Low',
  [PRIORITY_LEVELS.MEDIUM]: 'Medium',
  [PRIORITY_LEVELS.HIGH]: 'High',
};

export const SCREEN_NAMES = {
  SPLASH: 'Splash',
  LOGIN: 'Login',
  SIGNUP: 'SignUp',
  TASK_LIST: 'TaskList',
  TASK_DETAIL: 'TaskDetail',
  TASK_FORM: 'TaskForm',
  CATEGORIES: 'Categories',
  PROFILE: 'Profile',
};

export const MESSAGES = {
  TASK_CREATED: 'Task created successfully!',
  TASK_UPDATED: 'Task updated successfully!',
  TASK_DELETED: 'Task deleted successfully!',
  CATEGORY_CREATED: 'Category created successfully!',
  CATEGORY_UPDATED: 'Category updated successfully!',
  CATEGORY_DELETED: 'Category deleted successfully!',
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  VALIDATION_ERROR: 'Please fill in all required fields.',
  UNEXPECTED_ERROR: 'An unexpected error occurred. Please try again.',
};

export const VALIDATION_RULES = {
  MIN_PASSWORD_LENGTH: 6,
  MIN_TASK_TITLE_LENGTH: 3,
  MAX_TASK_TITLE_LENGTH: 100,
  MAX_TASK_DESCRIPTION_LENGTH: 500,
  MAX_CATEGORY_NAME_LENGTH: 50,
};
