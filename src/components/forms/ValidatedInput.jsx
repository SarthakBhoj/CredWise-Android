import React, { useState, useEffect } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";
import { ValidationUtils } from "../../lib/validation";

const ValidatedInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  errors = [],
  touched = false,
  required = false,
  placeholder,
  className = "",
  realTimeValidation = false,
  validationType = null,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState(null);

  // Debounced real-time validation
  useEffect(() => {
    if (realTimeValidation && value && validationType) {
      const debouncedValidation = ValidationUtils.debounce(async () => {
        setIsValidating(true);

        try {
          let result;
          switch (validationType) {
            case "email":
              result = await ValidationUtils.checkEmailAvailability(value);
              break;
            case "password":
              result = await ValidationUtils.checkPasswordStrength(value);
              break;
            default:
              result = { isValid: true, errors: [] };
          }

          setValidationStatus(result);
        } catch (error) {
          setValidationStatus({
            isValid: false,
            errors: ["Validation failed"],
          });
        } finally {
          setIsValidating(false);
        }
      }, 500);

      debouncedValidation();
    }
  }, [value, realTimeValidation, validationType]);

  const hasErrors = errors.length > 0;
  const isValid = touched && !hasErrors && value;
  const showValidation = touched || (realTimeValidation && value);

  const getInputClassName = () => {
    let baseClass = `input-field ${className}`;

    if (showValidation) {
      if (hasErrors) {
        baseClass +=
          " border-red-500 focus:border-red-500 focus:ring-red-500/20";
      } else if (isValid) {
        baseClass +=
          " border-green-500 focus:border-green-500 focus:ring-green-500/20";
      }
    }

    return baseClass;
  };

  const getValidationIcon = () => {
    if (isValidating) {
      return (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
      );
    }

    if (showValidation) {
      if (hasErrors) {
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      } else if (isValid) {
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      }
    }

    return null;
  };

  const handlePasswordToggle = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={name} className="text-sm font-medium text-stone-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>

      <div className="relative">
        <Input
          id={name}
          name={name}
          type={type === "password" && showPassword ? "text" : type}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          onBlur={() => onBlur && onBlur(name)}
          placeholder={placeholder}
          className={getInputClassName()}
          {...props}
        />

        {/* Password toggle button */}
        {type === "password" && (
          <button
            type="button"
            onClick={handlePasswordToggle}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-stone-600"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}

        {/* Validation icon */}
        {type !== "password" && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {getValidationIcon()}
          </div>
        )}
      </div>

      {/* Error messages */}
      {showValidation && hasErrors && (
        <div className="space-y-1">
          {errors.map((error, index) => (
            <p
              key={index}
              className="text-sm text-red-600 flex items-center space-x-1"
            >
              <AlertCircle className="h-3 w-3" />
              <span>{error}</span>
            </p>
          ))}
        </div>
      )}

      {/* Real-time validation feedback */}
      {realTimeValidation && validationStatus && !hasErrors && (
        <div className="space-y-1">
          {validationStatus.errors?.map((error, index) => (
            <p
              key={index}
              className="text-sm text-yellow-600 flex items-center space-x-1"
            >
              <AlertCircle className="h-3 w-3" />
              <span>{error}</span>
            </p>
          ))}

          {validationType === "email" &&
            validationStatus.valid &&
            validationStatus.available && (
              <p className="text-sm text-green-600 flex items-center space-x-1">
                <CheckCircle className="h-3 w-3" />
                <span>Email is available</span>
              </p>
            )}

          {validationType === "password" && validationStatus.isValid && (
            <p className="text-sm text-green-600 flex items-center space-x-1">
              <CheckCircle className="h-3 w-3" />
              <span>Strong password</span>
            </p>
          )}
        </div>
      )}

      {/* Password strength indicator */}
      {type === "password" && value && validationStatus && (
        <div className="space-y-2">
          <div className="flex space-x-1">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`h-1 flex-1 rounded ${
                  validationStatus.strength === "strong" && level <= 4
                    ? "bg-green-500"
                    : validationStatus.strength === "medium" && level <= 2
                      ? "bg-yellow-500"
                      : level === 1
                        ? "bg-red-500"
                        : "bg-stone-200"
                }`}
              />
            ))}
          </div>
          <p
            className={`text-xs ${
              validationStatus.strength === "strong"
                ? "text-green-600"
                : validationStatus.strength === "medium"
                  ? "text-yellow-600"
                  : "text-red-600"
            }`}
          >
            Password strength: {validationStatus.strength}
          </p>
        </div>
      )}
    </div>
  );
};

export default ValidatedInput;
