import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Briefcase,
  DollarSign,
  CreditCard,
  Target,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Progress } from "../ui/progress";
import ValidatedInput from "../forms/ValidatedInput";
import { ValidationUtils } from "../../lib/validation";
import { apiEndpoints } from "../../lib/api";
import { useAuth } from "../../contexts/AuthContext";
import debug from "../../lib/debug";
import toast from "react-hot-toast";

const OnboardingWizard = ({ onComplete, onSkip }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1: Personal Information
    name: user?.full_name || "",
    age: "",

    // Step 2: Employment Information
    employment_type: "salaried",
    monthly_income: "",

    // Step 3: Financial Information
    monthly_expenses: "",
    existing_emis: "0",

    // Step 4: Goals (Optional)
    primary_goal: "improve_credit_score",
    target_credit_score: "750",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const steps = [
    {
      id: "personal",
      title: "Personal Information",
      description: "Tell us about yourself",
      icon: User,
      fields: ["name", "age"],
    },
    {
      id: "employment",
      title: "Employment Details",
      description: "Your work and income information",
      icon: Briefcase,
      fields: ["employment_type", "monthly_income"],
    },
    {
      id: "financial",
      title: "Financial Overview",
      description: "Your current financial situation",
      icon: DollarSign,
      fields: ["monthly_expenses", "existing_emis"],
    },
    {
      id: "goals",
      title: "Financial Goals",
      description: "What would you like to achieve? (Optional)",
      icon: Target,
      fields: ["primary_goal", "target_credit_score"],
      optional: true,
    },
  ];

  const employmentTypes = [
    { value: "salaried", label: "Salaried Employee" },
    { value: "self_employed", label: "Self Employed" },
    { value: "business_owner", label: "Business Owner" },
    { value: "freelancer", label: "Freelancer" },
    { value: "student", label: "Student" },
    { value: "retired", label: "Retired" },
  ];

  const goalTypes = [
    { value: "improve_credit_score", label: "Improve Credit Score" },
    { value: "get_loan", label: "Get a Loan" },
    { value: "reduce_debt", label: "Reduce Debt" },
    { value: "save_money", label: "Save Money" },
    { value: "invest", label: "Start Investing" },
  ];

  const validateStep = (stepIndex) => {
    const step = steps[stepIndex];
    const stepErrors = {};
    let isValid = true;

    step.fields.forEach((field) => {
      const value = formData[field];

      switch (field) {
        case "name":
          if (!value || value.trim().length < 2) {
            stepErrors[field] = ["Name must be at least 2 characters"];
            isValid = false;
          }
          break;

        case "age":
          const age = parseInt(value);
          if (!age || age < 18 || age > 100) {
            stepErrors[field] = ["Age must be between 18 and 100"];
            isValid = false;
          }
          break;

        case "monthly_income":
          const income = parseFloat(value);
          if (!income || income <= 0) {
            stepErrors[field] = ["Monthly income is required"];
            isValid = false;
          } else if (income < 10000) {
            stepErrors[field] = ["Monthly income seems too low"];
            isValid = false;
          }
          break;

        case "monthly_expenses":
          const expenses = parseFloat(value);
          const income2 = parseFloat(formData.monthly_income);
          if (expenses < 0) {
            stepErrors[field] = ["Expenses cannot be negative"];
            isValid = false;
          } else if (income2 && expenses > income2) {
            stepErrors[field] = ["Expenses cannot exceed income"];
            isValid = false;
          }
          break;

        case "existing_emis":
          const emis = parseFloat(value);
          if (emis < 0) {
            stepErrors[field] = ["EMIs cannot be negative"];
            isValid = false;
          }
          break;
      }
    });

    setErrors((prev) => ({ ...prev, ...stepErrors }));
    return isValid;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear errors when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: [] }));
    }
  };

  const handleNext = () => {
    const currentStepFields = steps[currentStep].fields;
    const newTouched = {};
    currentStepFields.forEach((field) => {
      newTouched[field] = true;
    });
    setTouched((prev) => ({ ...prev, ...newTouched }));

    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSkipStep = () => {
    if (steps[currentStep].optional) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Create user profile
      const profileData = {
        name: formData.name,
        age: parseInt(formData.age),
        employment_type: formData.employment_type,
        monthly_income: parseFloat(formData.monthly_income),
        monthly_expenses: parseFloat(formData.monthly_expenses) || 0,
        existing_emis: parseFloat(formData.existing_emis) || 0,
      };

      const response = await apiEndpoints.createProfile(profileData);

      if (response.data) {
        toast.success("Profile created successfully! 🎉");
        onComplete(response.data);
      }
    } catch (error) {
      debug.error("Error creating profile:", error);
      toast.error("Failed to create profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkipOnboarding = () => {
    toast.info("You can complete your profile anytime from Settings");
    onSkip();
  };

  const progress = ((currentStep + 1) / steps.length) * 100;
  const currentStepData = steps[currentStep];
  const StepIcon = currentStepData.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl mx-auto shadow-xl border-0">
        <CardHeader className="text-center pb-6">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-stone-900">
            Welcome to CredWise! 🎉
          </CardTitle>
          <CardDescription className="text-lg">
            Let's set up your financial profile to get personalized insights
          </CardDescription>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-stone-600 mb-2">
              <span>
                Step {currentStep + 1} of {steps.length}
              </span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step Header */}
          <div className="flex items-center space-x-4 p-4 bg-stone-50 rounded-lg">
            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
              <StepIcon className="w-6 h-6 text-teal-600" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900">
                {currentStepData.title}
              </h3>
              <p className="text-sm text-stone-600">
                {currentStepData.description}
              </p>
            </div>
          </div>

          {/* Step Content */}
          <div className="space-y-4">
            {/* Step 1: Personal Information */}
            {currentStep === 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ValidatedInput
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  errors={errors.name || []}
                  touched={touched.name}
                  required
                  placeholder="Enter your full name"
                />
                <ValidatedInput
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleChange}
                  errors={errors.age || []}
                  touched={touched.age}
                  required
                  placeholder="Enter your age"
                  min="18"
                  max="100"
                />
              </div>
            )}

            {/* Step 2: Employment Information */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Employment Type *
                  </label>
                  <select
                    value={formData.employment_type}
                    onChange={(e) =>
                      handleChange("employment_type", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  >
                    {employmentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <ValidatedInput
                  label="Monthly Income"
                  name="monthly_income"
                  type="number"
                  value={formData.monthly_income}
                  onChange={handleChange}
                  errors={errors.monthly_income || []}
                  touched={touched.monthly_income}
                  required
                  placeholder="Enter your monthly income"
                  min="0"
                />
              </div>
            )}

            {/* Step 3: Financial Information */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <ValidatedInput
                  label="Monthly Expenses"
                  name="monthly_expenses"
                  type="number"
                  value={formData.monthly_expenses}
                  onChange={handleChange}
                  errors={errors.monthly_expenses || []}
                  touched={touched.monthly_expenses}
                  placeholder="Enter your monthly expenses"
                  min="0"
                />

                <ValidatedInput
                  label="Existing EMIs"
                  name="existing_emis"
                  type="number"
                  value={formData.existing_emis}
                  onChange={handleChange}
                  errors={errors.existing_emis || []}
                  touched={touched.existing_emis}
                  placeholder="Enter existing EMI amount (0 if none)"
                  min="0"
                />

                {/* Financial Summary */}
                {formData.monthly_income && formData.monthly_expenses && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-900 mb-2">
                      Financial Summary
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-blue-700">
                          Disposable Income:
                        </span>
                        <span className="font-medium ml-2">
                          ₹
                          {(
                            parseFloat(formData.monthly_income) -
                            parseFloat(formData.monthly_expenses || 0) -
                            parseFloat(formData.existing_emis || 0)
                          ).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-blue-700">EMI Capacity:</span>
                        <span className="font-medium ml-2">
                          ₹
                          {(
                            parseFloat(formData.monthly_income) * 0.4 -
                            parseFloat(formData.existing_emis || 0)
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Goals (Optional) */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Primary Financial Goal
                  </label>
                  <select
                    value={formData.primary_goal}
                    onChange={(e) =>
                      handleChange("primary_goal", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  >
                    {goalTypes.map((goal) => (
                      <option key={goal.value} value={goal.value}>
                        {goal.label}
                      </option>
                    ))}
                  </select>
                </div>

                {formData.primary_goal === "improve_credit_score" && (
                  <ValidatedInput
                    label="Target Credit Score"
                    name="target_credit_score"
                    type="number"
                    value={formData.target_credit_score}
                    onChange={handleChange}
                    placeholder="e.g., 750"
                    min="300"
                    max="850"
                  />
                )}

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-900">
                        Almost Done!
                      </h4>
                      <p className="text-sm text-green-700">
                        We'll use this information to provide personalized
                        recommendations and track your progress.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center pt-6 border-t">
            <div className="flex space-x-2">
              {currentStep > 0 && (
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </Button>
              )}

              <Button
                variant="ghost"
                onClick={handleSkipOnboarding}
                className="text-stone-500 hover:text-stone-700"
              >
                Skip Setup
              </Button>
            </div>

            <div className="flex space-x-2">
              {currentStepData.optional && currentStep < steps.length - 1 && (
                <Button
                  variant="outline"
                  onClick={handleSkipStep}
                  className="flex items-center space-x-2"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>Skip</span>
                </Button>
              )}

              {currentStep < steps.length - 1 ? (
                <Button
                  onClick={handleNext}
                  className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="bg-teal-600 hover:bg-teal-700 flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating Profile...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Complete Setup</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingWizard;
