// useForm Hook - Custom hook for form state and validation
// Handles form inputs, validation, and submission

import { useState, useCallback } from 'react';

/**
 * Custom hook for managing form state
 * @param {Object} initialValues - Initial form values
 * @param {Function} onSubmit - Callback when form is submitted
 * @param {Object} validators - Validation functions for each field
 * @returns {Object} Form state and handlers
 */
export const useForm = (initialValues, onSubmit, validators = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});

  const handleChange = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  }, [errors]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));
    // Validate on blur
    if (validators[name]) {
      const error = validators[name](values[name]);
      if (error) {
        setErrors(prev => ({
          ...prev,
          [name]: error,
        }));
      }
    }
  }, [values, validators]);

  const validate = () => {
    const newErrors = {};
    Object.keys(validators).forEach(field => {
      const error = validators[field](values[field]);
      if (error) {
        newErrors[field] = error;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(async () => {
    if (!validate()) {
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [values, onSubmit]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setFieldValue: handleChange,
    setFieldTouched: handleBlur,
    handleSubmit,
    resetForm,
    setValues,
  };
};
