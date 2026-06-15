// Task Service - CRUD operations for Tasks and Categories
// Handles all Firestore interactions for the app

import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebaseConfig';

const TASKS_COLLECTION = 'tasks';
const CATEGORIES_COLLECTION = 'categories';

// ============ TASK OPERATIONS ============

/**
 * Fetch all tasks for a specific user
 * @param {string} userId - The user's ID
 * @returns {Promise<Array>} Array of tasks
 */
export const fetchTasks = async (userId) => {
  try {
    const q = query(
      collection(db, TASKS_COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      dueDate: doc.data().dueDate?.toDate?.() || null,
    }));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    throw error;
  }
};

/**
 * Fetch a single task by ID
 * @param {string} taskId - The task ID
 * @returns {Promise<Object>} Task object
 */
export const fetchTaskById = async (taskId) => {
  try {
    const docRef = doc(db, TASKS_COLLECTION, taskId);
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) {
      throw new Error('Task not found');
    }
    return {
      id: snapshot.id,
      ...snapshot.data(),
      createdAt: snapshot.data().createdAt?.toDate?.() || new Date(),
      dueDate: snapshot.data().dueDate?.toDate?.() || null,
    };
  } catch (error) {
    console.error('Error fetching task:', error);
    throw error;
  }
};

/**
 * Create a new task
 * @param {Object} taskData - Task data
 * @returns {Promise<string>} New task ID
 */
export const createTask = async (taskData) => {
  try {
    const dataToSave = {
      ...taskData,
      createdAt: Timestamp.now(),
      dueDate: taskData.dueDate ? Timestamp.fromDate(taskData.dueDate) : null,
      status: taskData.status || 'todo',
    };
    const docRef = await addDoc(collection(db, TASKS_COLLECTION), dataToSave);
    return docRef.id;
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
};

/**
 * Update an existing task
 * @param {string} taskId - The task ID
 * @param {Object} updateData - Updated task data
 * @returns {Promise<void>}
 */
export const updateTask = async (taskId, updateData) => {
  try {
    const docRef = doc(db, TASKS_COLLECTION, taskId);
    const dataToSave = { ...updateData };
    
    // Convert dates to Timestamps
    if (updateData.dueDate) {
      dataToSave.dueDate = updateData.dueDate instanceof Date 
        ? Timestamp.fromDate(updateData.dueDate)
        : updateData.dueDate;
    }
    
    dataToSave.updatedAt = Timestamp.now();
    
    await updateDoc(docRef, dataToSave);
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
};

/**
 * Delete a task
 * @param {string} taskId - The task ID
 * @returns {Promise<void>}
 */
export const deleteTask = async (taskId) => {
  try {
    const docRef = doc(db, TASKS_COLLECTION, taskId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};

// ============ CATEGORY OPERATIONS ============

/**
 * Fetch all categories for a user
 * @param {string} userId - The user's ID
 * @returns {Promise<Array>} Array of categories
 */
export const fetchCategories = async (userId) => {
  try {
    const q = query(
      collection(db, CATEGORIES_COLLECTION),
      where('userId', '==', userId),
      orderBy('name', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

/**
 * Create a new category
 * @param {Object} categoryData - Category data { name, color, userId }
 * @returns {Promise<string>} New category ID
 */
export const createCategory = async (categoryData) => {
  try {
    const dataToSave = {
      ...categoryData,
      createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, CATEGORIES_COLLECTION), dataToSave);
    return docRef.id;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};

/**
 * Update a category
 * @param {string} categoryId - The category ID
 * @param {Object} updateData - Updated category data
 * @returns {Promise<void>}
 */
export const updateCategory = async (categoryId, updateData) => {
  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await updateDoc(docRef, {
      ...updateData,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
};

/**
 * Delete a category
 * @param {string} categoryId - The category ID
 * @returns {Promise<void>}
 */
export const deleteCategory = async (categoryId) => {
  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};
