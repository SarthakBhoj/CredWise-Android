import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  UserPlus,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import ValidatedInput from "../forms/ValidatedInput";
import { ValidationUtils } from "../../lib/validation";
import toast from "react-hot-toast";

const SignupForm = ({ onSignup, onSwitchToLogin, loading }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupError, setSignupError] = useState(""); // Add signup error state

  // Validation rules
  const validationRules = {
    fullName: (value) => {
      const validation = ValidationUtils.validateFullName(value);
      return validation.isValid ? [] : validation.errors;
    },
    email: (value) => {
      const validation = ValidationUtils.validateEmail(value);
      return validation.isValid ? [] : validation.errors;
    },
    password: (value) => {
      const validation = ValidationUtils.validatePassword(value);
      return validation.isValid ? [] : validation.errors;
    },
    confirmPassword: (value, values) => {
      if (!value) return ["Please confirm your password"];
      if (value !== values.password) return ["Passwords do not match"];
      return [];
    },
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear signup error when user starts typing
    if (signupError) {
      setSignupError("");
    }

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: [],
      }));
    }

    // Validate field if it has been touched
    if (touched[name]) {
      const fieldErrors = validationRules[name](value, {
        ...formData,
        [name]: value,
      });
      setErrors((prev) => ({
        ...prev,
        [name]: fieldErrors,
      }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    const fieldErrors = validationRules[name](formData[name], formData);
    setErrors((prev) => ({
      ...prev,
      [name]: fieldErrors,
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach((name) => {
      const fieldErrors = validationRules[name](formData[name], formData);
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsSubmitting(true);
    setSignupError(""); // Clear previous signup errors

    try {
      const result = await onSignup(
        formData.email,
        formData.password,
        formData.fullName,
      );

      if (!result.success) {
        setSignupError(result.error || "Signup failed");
        // Don't show toast here as AuthContext already shows it
      }
    } catch (error) {
      const errorMessage = "An unexpected error occurred";
      setSignupError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = Object.keys(validationRules).every(
    (key) => formData[key] && (!errors[key] || errors[key].length === 0),
  );

  return (
    <Card className="w-full max-w-md mx-auto p-8 bg-white shadow-xl border-0">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-2">
          Create Account
        </h2>
        <p className="text-stone-600">
          Join CredWise and take control of your financial future
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Signup Error Display */}
        {signupError && (
          <div
            style={{
              padding: "16px",
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "8px",
              marginBottom: "24px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <AlertCircle
                style={{
                  height: "16px",
                  width: "16px",
                  color: "#dc2626",
                  flexShrink: 0,
                }}
              />
              <p style={{ margin: 0, fontSize: "14px", color: "#b91c1c" }}>
                {signupError}
              </p>
            </div>
          </div>
        )}

        <ValidatedInput
          label="Full Name"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={handleChange}
          onBlur={handleBlur}
          errors={errors.fullName || []}
          touched={touched.fullName}
          required
          placeholder="Enter your full name"
          realTimeValidation={false}
        />

        <ValidatedInput
          label="Email Address"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          onBlur={handleBlur}
          errors={errors.email || []}
          touched={touched.email}
          required
          placeholder="Enter your email"
          realTimeValidation={true}
          validationType="email"
        />

        <ValidatedInput
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          onBlur={handleBlur}
          errors={errors.password || []}
          touched={touched.password}
          required
          placeholder="Create a strong password"
          realTimeValidation={true}
          validationType="password"
        />

        <ValidatedInput
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          errors={errors.confirmPassword || []}
          touched={touched.confirmPassword}
          required
          placeholder="Confirm your password"
        />

        <Button
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3"
          disabled={loading || isSubmitting || !isFormValid}
        >
          {loading || isSubmitting ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Creating Account...</span>
            </div>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-stone-600">
          Already have an account?{" "}
          <button
            onClick={onSwitchToLogin}
            className="text-teal-600 hover:text-teal-700 font-medium"
          >
            Sign in
          </button>
        </p>
      </div>

      {/* Security notice */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start space-x-2">
          <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-700">
            <p className="font-medium">Your data is secure</p>
            <p>
              We use industry-standard encryption to protect your information
              and never share your data with third parties.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-stone-50 rounded-lg">
        <p className="text-sm text-stone-600">
          By creating an account, you agree to our Terms of Service and Privacy
          Policy.
        </p>
      </div>
    </Card>
  );
};

export default SignupForm;
