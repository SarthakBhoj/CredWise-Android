// Frontend validation utilities
import { api } from "./api";

export class ValidationUtils {
  // Email validation
  static validateEmail(email) {
    const errors = [];

    // Basic format check
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
      errors.push("Invalid email format");
    }

    // Length check
    if (email.length > 254) {
      errors.push("Email address is too long");
    }

    // Domain validation
    if (email.includes("@")) {
      const [local, domain] = email.split("@");
      if (local.length > 64) {
        errors.push("Email local part is too long");
      }
      if (domain.length > 253) {
        errors.push("Email domain is too long");
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Password validation
  static validatePassword(password) {
    const errors = [];

    if (password.length < 8) {
      errors.push("Password must be at least 8 characters long");
    }
    if (password.length > 128) {
      errors.push("Password must be less than 128 characters");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }
    if (!/\d/.test(password)) {
      errors.push("Password must contain at least one number");
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("Password must contain at least one special character");
    }
    if (/\s/.test(password)) {
      errors.push("Password cannot contain spaces");
    }

    // Common password patterns
    const commonPatterns = [
      /123456/,
      /password/i,
      /qwerty/i,
      /abc123/i,
      /admin/i,
      /letmein/i,
      /welcome/i,
      /monkey/i,
    ];

    for (const pattern of commonPatterns) {
      if (pattern.test(password)) {
        errors.push("Password contains common patterns and is not secure");
        break;
      }
    }

    // Calculate strength
    let strength = "weak";
    if (errors.length === 0) {
      strength = "strong";
    } else if (errors.length <= 2) {
      strength = "medium";
    }

    return {
      isValid: errors.length === 0,
      errors,
      strength,
    };
  }

  // Full name validation
  static validateFullName(name) {
    const errors = [];

    if (!name || name.trim().length < 2) {
      errors.push("Full name must be at least 2 characters long");
    }
    if (name.length > 100) {
      errors.push("Full name must be less than 100 characters");
    }
    if (!/^[a-zA-Z\s\-\.\']+$/.test(name)) {
      errors.push(
        "Full name can only contain letters, spaces, hyphens, dots, and apostrophes",
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Financial validation
  static validateFinancialData(data) {
    const errors = {};

    // Monthly income validation
    if (!data.monthly_income || data.monthly_income <= 0) {
      errors.monthly_income = ["Monthly income must be greater than 0"];
    } else if (data.monthly_income > 10000000) {
      errors.monthly_income = ["Monthly income seems unreasonably high"];
    }

    // Monthly expenses validation
    if (data.monthly_expenses < 0) {
      errors.monthly_expenses = ["Monthly expenses cannot be negative"];
    } else if (
      data.monthly_income &&
      data.monthly_expenses > data.monthly_income
    ) {
      errors.monthly_expenses = [
        "Monthly expenses cannot exceed monthly income",
      ];
    }

    // Existing EMIs validation
    if (data.existing_emis < 0) {
      errors.existing_emis = ["Existing EMIs cannot be negative"];
    } else if (
      data.monthly_income &&
      data.existing_emis > data.monthly_income * 0.8
    ) {
      errors.existing_emis = [
        "Existing EMIs seem unreasonably high compared to income",
      ];
    }

    // Age validation
    if (!data.age || data.age < 18) {
      errors.age = ["Age must be at least 18 years"];
    } else if (data.age > 100) {
      errors.age = ["Age must be less than 100 years"];
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  // Real-time email availability check
  static async checkEmailAvailability(email) {
    try {
      const response = await api.get(
        `/auth/validate-email/${encodeURIComponent(email)}`,
      );
      return response.data;
    } catch (error) {
      return {
        valid: false,
        available: false,
        errors: ["Unable to check email availability"],
      };
    }
  }

  // Real-time password strength check
  static async checkPasswordStrength(password) {
    try {
      const response = await api.post("/auth/validate-password", { password });
      return response.data;
    } catch (error) {
      return this.validatePassword(password);
    }
  }

  // Debounce utility for real-time validation
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Format currency
  static formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  // Format percentage
  static formatPercentage(value, decimals = 1) {
    return `${value.toFixed(decimals)}%`;
  }
}

// Form validation hook
import { useState } from "react";

export const useFormValidation = (initialState, validationRules) => {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (name, value) => {
    if (validationRules[name]) {
      const fieldErrors = validationRules[name](value, values);
      setErrors((prev) => ({
        ...prev,
        [name]: fieldErrors,
      }));
      return fieldErrors.length === 0;
    }
    return true;
  };

  const handleChange = (name, value) => {
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
    validateField(name, values[name]);
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach((name) => {
      const fieldErrors = validationRules[name](values[name], values);
      if (fieldErrors.length > 0) {
        newErrors[name] = fieldErrors;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched(
      Object.keys(validationRules).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {}),
    );

    return isValid;
  };

  const handleSubmit = async (onSubmit) => {
    setIsSubmitting(true);

    if (validateForm()) {
      try {
        await onSubmit(values);
      } catch (error) {
        console.error("Form submission error:", error);
      }
    }

    setIsSubmitting(false);
  };

  const reset = () => {
    setValues(initialState);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  };

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    validateForm,
    reset,
    setValues,
    setErrors,
  };
};
