import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  Clock,
  Server,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import ValidatedInput from "../forms/ValidatedInput";
import { ValidationUtils } from "../../lib/validation";
import toast from "react-hot-toast";

const LoginForm = ({ onLogin, onSwitchToSignup, loading }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState(""); // Add login error state
  const [errorTimestamp, setErrorTimestamp] = useState(null); // Track when error was set
  const [showColdStartWarning, setShowColdStartWarning] = useState(false);
  const [coldStartTimer, setColdStartTimer] = useState(0);

  // Persistent error handling - restore error from localStorage if it exists
  useEffect(() => {
    const savedError = localStorage.getItem("credwise_login_error");
    const savedTimestamp = localStorage.getItem(
      "credwise_login_error_timestamp",
    );

    if (savedError && savedTimestamp) {
      const errorAge = Date.now() - parseInt(savedTimestamp);
      // Only restore error if it's less than 30 seconds old
      if (errorAge < 30000) {
        setLoginError(savedError);
        setErrorTimestamp(new Date(parseInt(savedTimestamp)));
      } else {
        // Clear old errors
        localStorage.removeItem("credwise_login_error");
        localStorage.removeItem("credwise_login_error_timestamp");
      }
    }
  }, []);

  // Save error to localStorage when it changes
  useEffect(() => {
    if (loginError) {
      localStorage.setItem("credwise_login_error", loginError);
      localStorage.setItem(
        "credwise_login_error_timestamp",
        Date.now().toString(),
      );
    } else {
      localStorage.removeItem("credwise_login_error");
      localStorage.removeItem("credwise_login_error_timestamp");
    }
  }, [loginError]);

  // Validation rules
  const validationRules = {
    email: (value) => {
      if (!value) return ["Email is required"];
      const validation = ValidationUtils.validateEmail(value);
      return validation.isValid ? [] : validation.errors;
    },
    password: (value) => {
      if (!value) return ["Password is required"];
      return [];
    },
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear login error when user starts typing
    if (loginError) {
      setLoginError("");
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
      const fieldErrors = validationRules[name](value);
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

    const fieldErrors = validationRules[name](formData[name]);
    setErrors((prev) => ({
      ...prev,
      [name]: fieldErrors,
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach((name) => {
      const fieldErrors = validationRules[name](formData[name]);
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
    // Prevent all default behaviors
    e.preventDefault();
    e.stopPropagation();

    // Additional safety measures to prevent form refresh
    if (e.target) {
      e.target.preventDefault?.();
    }

    // Validate form first
    if (!validateForm()) {
      const validationError = "Please fix the errors in the form";
      setLoginError(validationError);
      toast.error(validationError, {
        duration: 4000,
        style: {
          background: "#fef2f2",
          color: "#b91c1c",
          border: "1px solid #fecaca",
        },
      });
      return false;
    }

    // Prevent multiple submissions
    if (isSubmitting || loading) {
      return false;
    }

    setIsSubmitting(true);
    setLoginError(""); // Clear previous login errors

    // Show cold start warning after 5 seconds (judges might skip landing page)
    const coldStartTimeout = setTimeout(() => {
      setShowColdStartWarning(true);
      // Start timer
      const timerInterval = setInterval(() => {
        setColdStartTimer((prev) => prev + 1);
      }, 1000);

      // Store interval ID to clear it later
      window.coldStartTimerInterval = timerInterval;
    }, 5000);

    try {
      const result = await onLogin(
        formData.email,
        formData.password,
        formData.rememberMe,
      );

      // Clear cold start warning and timer
      clearTimeout(coldStartTimeout);
      if (window.coldStartTimerInterval) {
        clearInterval(window.coldStartTimerInterval);
      }
      setShowColdStartWarning(false);
      setColdStartTimer(0);

      if (!result || !result.success) {
        const errorMessage =
          result?.error || "Login failed - please check your credentials";

        // Set error state immediately with timestamp
        setLoginError(errorMessage);
        setErrorTimestamp(new Date());

        // Show toast with enhanced styling and longer duration
        toast.error(errorMessage, {
          duration: 8000, // Longer duration for better visibility
          position: "top-center",
          style: {
            background: "#fef2f2",
            color: "#b91c1c",
            border: "2px solid #fecaca",
            borderRadius: "8px",
            padding: "16px",
            fontSize: "14px",
            fontWeight: "500",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          },
          iconTheme: {
            primary: "#b91c1c",
            secondary: "#fef2f2",
          },
        });

        // Force a small delay to ensure error state is visible
        await new Promise((resolve) => setTimeout(resolve, 100));
      } else {
        setLoginError(""); // Clear errors on success
      }
    } catch (error) {
      // Clear cold start warning and timer on error
      clearTimeout(coldStartTimeout);
      if (window.coldStartTimerInterval) {
        clearInterval(window.coldStartTimerInterval);
      }
      setShowColdStartWarning(false);
      setColdStartTimer(0);

      const errorMessage = "An unexpected error occurred. Please try again.";
      setLoginError(errorMessage);
      setErrorTimestamp(new Date());

      toast.error(errorMessage, {
        duration: 6000,
        position: "top-center",
        style: {
          background: "#fef2f2",
          color: "#b91c1c",
          border: "2px solid #fecaca",
        },
      });
    } finally {
      setIsSubmitting(false);
    }

    // Explicitly prevent any default form behavior
    return false;
  };

  const isFormValid = Object.keys(validationRules).every(
    (key) => formData[key] && (!errors[key] || errors[key].length === 0),
  );

  return (
    <Card className="w-full max-w-md mx-auto p-8 bg-white shadow-xl border-0">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center">
            <LogIn className="w-6 h-6 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Welcome Back</h2>
        <p className="text-stone-600">Sign in to your CredWise account</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        noValidate
        autoComplete="off"
        method="post"
        action="javascript:void(0);"
      >
        {/* Enhanced Login Error Display */}
        {loginError && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-300 rounded-lg shadow-sm animate-pulse">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-base font-semibold text-red-800 mb-1">
                  Login Failed
                </h4>
                <p className="text-sm text-red-700 leading-relaxed">
                  {loginError}
                </p>
                <div className="mt-2 text-xs text-red-600">
                  <p>• Double-check your email and password</p>
                  <p>• Make sure Caps Lock is off</p>
                  <p>• Try copying and pasting your credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoginError("")}
                className="text-red-400 hover:text-red-600 transition-colors"
                aria-label="Dismiss error"
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Cold Start Warning Panel */}
        {showColdStartWarning && (
          <div className="mb-6 p-4 bg-amber-50 border-2 border-amber-300 rounded-lg shadow-sm">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <Server className="h-6 w-6 text-amber-600 animate-pulse" />
              </div>
              <div className="flex-1">
                <h4 className="text-base font-semibold text-amber-800 mb-2 flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Server Starting Up...
                </h4>
                <p className="text-sm text-amber-700 leading-relaxed mb-3">
                  Our backend server is starting up. This usually takes 50-60
                  seconds on free hosting services.
                </p>
                <div className="bg-amber-100 rounded-lg p-3 mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-amber-800">
                      Progress
                    </span>
                    <span className="text-xs text-amber-700">
                      {coldStartTimer}s elapsed
                    </span>
                  </div>
                  <div className="w-full bg-amber-200 rounded-full h-2">
                    <div
                      className="bg-amber-600 h-2 rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${Math.min((coldStartTimer / 50) * 100, 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="text-xs text-amber-700 space-y-1">
                  <p>• ✅ This is normal for free hosting services</p>
                  <p>• ⏱️ Subsequent requests will be instant</p>
                  <p>• 🔄 Please keep this tab open and wait</p>
                  <p>• 🚀 Your login will complete automatically</p>
                </div>
              </div>
            </div>
          </div>
        )}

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
          realTimeValidation={false}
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
          placeholder="Enter your password"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <input
              id="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) => handleChange("rememberMe", e.target.checked)}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-stone-300 rounded"
            />
            <label htmlFor="rememberMe" className="text-sm text-stone-600">
              Remember me
            </label>
          </div>

          <button
            type="button"
            className="text-sm text-teal-600 hover:text-teal-700 font-medium"
          >
            Forgot password?
          </button>
        </div>

        <Button
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3"
          disabled={loading || isSubmitting || !isFormValid}
          onMouseDown={(e) => e.preventDefault()} // Prevent any mouse-based submission
          onClick={(e) => {
            // Additional safety check
            if (loading || isSubmitting || !isFormValid) {
              e.preventDefault();
              e.stopPropagation();
              return false;
            }
            // Let the form onSubmit handle the actual submission
          }}
        >
          {loading || isSubmitting ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Signing In...</span>
            </div>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-stone-600">
          Don't have an account?{" "}
          <button
            onClick={onSwitchToSignup}
            className="text-teal-600 hover:text-teal-700 font-medium"
          >
            Create account
          </button>
        </p>
      </div>

      {/* Demo credentials */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-700">
            <p className="font-medium mb-2">Demo Credentials</p>
            <div className="space-y-1">
              <div>
                <p className="font-medium">Regular User:</p>
                <p>Email: demo@credwise.com</p>
                <p>Password: demo123</p>
              </div>
              <div className="mt-2">
                <p className="font-medium">Admin User:</p>
                <p>Email: admin@credwise.com</p>
                <p>Password: admin123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default LoginForm;
