import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, DollarSign, Briefcase, Save, ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  formatCurrency,
  safeDivision,
  safeToFixed,
  safeCalculation,
} from "../lib/utils";
import useStore from "../store/useStore";
import { useAuth } from "../contexts/AuthContext";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";
import toast from "react-hot-toast";

const employmentTypes = [
  { value: "salaried", label: "Salaried Employee" },
  { value: "self_employed", label: "Self Employed" },
  { value: "business_owner", label: "Business Owner" },
  { value: "freelancer", label: "Freelancer" },
  { value: "student", label: "Student" },
  { value: "retired", label: "Retired" },
];

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { user } = useAuth(); // Get authenticated user
  const { userProfile, setUserProfile, setLoading } = useStore();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    monthly_income: "",
    monthly_expenses: "",
    existing_emis: "",
    employment_type: "salaried",
  });

  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // Pre-fill with authenticated user data
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.full_name || "",
        email: user.email || "",
      }));
    }

    // If editing existing profile, populate form
    if (userProfile) {
      setFormData({
        name: userProfile.name || user?.full_name || "",
        email: userProfile.email || user?.email || "",
        age: userProfile.age?.toString() || "",
        monthly_income: userProfile.monthly_income?.toString() || "",
        monthly_expenses: userProfile.monthly_expenses?.toString() || "",
        existing_emis: userProfile.existing_emis?.toString() || "",
        employment_type: userProfile.employment_type || "salaried",
      });
      setIsEditing(true);
    }
  }, [userProfile, user]);

  // Load user profile when user changes
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!user) return;

      debug.log(
        "ProfileSetup: User changed, loading fresh profile data for user:",
        user.email,
      );
      setUserProfile(null);

      try {
        const profileResponse = await apiEndpoints.getAllProfiles();
        if (
          profileResponse.data &&
          profileResponse.data.length > 0 &&
          isMounted
        ) {
          const profile = profileResponse.data[0];
          setUserProfile(profile);
          debug.log("ProfileSetup: Loaded profile from backend:", profile.name);
        } else if (isMounted) {
          debug.log("ProfileSetup: No profile found for user:", user.email);
        }
      } catch (error) {
        debug.error("ProfileSetup: Error loading profile:", error);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    // Email validation removed since it's read-only
    if (!formData.age || formData.age < 18 || formData.age > 80) {
      newErrors.age = "Age must be between 18 and 80";
    }
    if (!formData.monthly_income || formData.monthly_income < 10000) {
      newErrors.monthly_income = "Monthly income must be at least ₹10,000";
    }
    if (!formData.monthly_expenses || formData.monthly_expenses < 0) {
      newErrors.monthly_expenses = "Monthly expenses cannot be negative";
    }
    if (formData.existing_emis < 0) {
      newErrors.existing_emis = "Existing EMIs cannot be negative";
    }

    // Logical validations
    const monthlyIncome = parseFloat(formData.monthly_income) || 0;
    const monthlyExpenses = parseFloat(formData.monthly_expenses) || 0;
    const existingEmis = parseFloat(formData.existing_emis) || 0;

    if (monthlyExpenses > monthlyIncome) {
      newErrors.monthly_expenses = "Expenses cannot exceed income";
    }

    if (existingEmis > monthlyIncome * 0.6) {
      newErrors.existing_emis = "EMIs seem too high compared to income";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      setLoading(true);

      const profileData = {
        name: formData.name.trim(),
        email: user?.email || formData.email.trim(), // Use authenticated user's email
        age: parseInt(formData.age),
        monthly_income: parseFloat(formData.monthly_income),
        monthly_expenses: parseFloat(formData.monthly_expenses),
        existing_emis: parseFloat(formData.existing_emis) || 0,
        employment_type: formData.employment_type,
      };

      // Run AI fraud detection before creating profile
      try {
        const fraudCheck = await apiEndpoints.aiFraudDetection({
          user_data: profileData,
          application_metadata: {
            ip_address: "127.0.0.1", // In production, get real IP
            user_agent: navigator.userAgent,
            timestamp: new Date().toISOString(),
          },
        });

        // Show fraud detection results if any high-risk alerts
        if (
          fraudCheck.data.overall_risk_level === "high" ||
          fraudCheck.data.overall_risk_level === "critical"
        ) {
          toast.error(
            `Profile verification required: ${fraudCheck.data.high_risk_alerts[0]?.description || "Please verify your information"}`,
          );

          // In production, you might want to require additional verification
          debug.warn("Fraud detection alert:", fraudCheck.data);
        } else if (fraudCheck.data.total_alerts > 0) {
          toast.warning(
            "Profile created with verification notes. Our team may contact you for additional verification.",
          );
        }
      } catch (error) {
        debug.warn("Fraud detection unavailable:", error);
        // Continue with profile creation even if fraud detection fails
      }

      let response;
      if (isEditing && userProfile?.id) {
        response = await apiEndpoints.updateProfile(
          userProfile.id,
          profileData,
        );
        toast.success("Profile updated successfully with AI analysis!");
      } else {
        response = await apiEndpoints.createProfile(profileData);
        toast.success(
          "Profile created successfully with AI-generated credit score!",
        );
      }

      setUserProfile(response.data);
      navigate("/dashboard");
    } catch (error) {
      debug.error("Error saving profile:", error);
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const calculateFinancialRatios = () => {
    const income = parseFloat(formData.monthly_income) || 0;
    const expenses = parseFloat(formData.monthly_expenses) || 0;
    const emis = parseFloat(formData.existing_emis) || 0;

    return {
      expenseRatio: safeDivision(expenses, income) * 100,
      emiRatio: safeDivision(emis, income) * 100,
      availableIncome: safeCalculation(() => income - expenses - emis, 0),
    };
  };

  const ratios = calculateFinancialRatios();

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-4xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-heading font-bold text-stone-900">
            {isEditing
              ? "Update Your Profile"
              : "Set Up Your Financial Profile"}
          </h1>
          <p className="mt-2 text-stone-600">
            {isEditing
              ? "Keep your information up to date for accurate recommendations"
              : "Help us understand your financial situation to provide personalized guidance"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-primary" />
                  <span>Personal & Financial Information</span>
                </CardTitle>
                <CardDescription>
                  All information is kept secure and used only for calculations.
                  We use simulated data for demonstrations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        placeholder="Enter your full name"
                        className={errors.name ? "border-red-500" : ""}
                      />
                      {errors.name && (
                        <p className="text-sm text-red-600">{errors.name}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        disabled={true}
                        placeholder="Email from your account"
                        className="bg-gray-50 text-gray-600 cursor-not-allowed"
                      />
                      <p className="text-xs text-stone-500">
                        Email cannot be changed. This is from your account
                        settings.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">Age *</Label>
                      <Input
                        id="age"
                        type="number"
                        value={formData.age}
                        onChange={(e) =>
                          handleInputChange("age", e.target.value)
                        }
                        placeholder="Enter your age"
                        min="18"
                        max="80"
                        className={errors.age ? "border-red-500" : ""}
                      />
                      {errors.age && (
                        <p className="text-sm text-red-600">{errors.age}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="employment_type">Employment Type *</Label>
                      <select
                        id="employment_type"
                        value={formData.employment_type}
                        onChange={(e) =>
                          handleInputChange("employment_type", e.target.value)
                        }
                        className="flex h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 focus-visible:border-teal-500"
                      >
                        {employmentTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-stone-900 mb-4 flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                      <span>Financial Details</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="monthly_income">
                          Monthly Income (₹) *
                        </Label>
                        <Input
                          id="monthly_income"
                          type="number"
                          value={formData.monthly_income}
                          onChange={(e) =>
                            handleInputChange("monthly_income", e.target.value)
                          }
                          placeholder="50000"
                          min="10000"
                          className={
                            errors.monthly_income ? "border-red-500" : ""
                          }
                        />
                        {errors.monthly_income && (
                          <p className="text-sm text-red-600">
                            {errors.monthly_income}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="monthly_expenses">
                          Monthly Expenses (₹) *
                        </Label>
                        <Input
                          id="monthly_expenses"
                          type="number"
                          value={formData.monthly_expenses}
                          onChange={(e) =>
                            handleInputChange(
                              "monthly_expenses",
                              e.target.value,
                            )
                          }
                          placeholder="25000"
                          min="0"
                          className={
                            errors.monthly_expenses ? "border-red-500" : ""
                          }
                        />
                        {errors.monthly_expenses && (
                          <p className="text-sm text-red-600">
                            {errors.monthly_expenses}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="existing_emis">Existing EMIs (₹)</Label>
                        <Input
                          id="existing_emis"
                          type="number"
                          value={formData.existing_emis}
                          onChange={(e) =>
                            handleInputChange("existing_emis", e.target.value)
                          }
                          placeholder="5000"
                          min="0"
                          className={
                            errors.existing_emis ? "border-red-500" : ""
                          }
                        />
                        {errors.existing_emis && (
                          <p className="text-sm text-red-600">
                            {errors.existing_emis}
                          </p>
                        )}
                        <p className="text-sm text-stone-500">
                          Include all existing loan EMIs (home, car, personal,
                          etc.)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end space-x-4 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate("/dashboard")}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex items-center space-x-2"
                    >
                      <Save className="h-4 w-4" />
                      <span>
                        {isEditing ? "Update Profile" : "Create Profile"}
                      </span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Financial Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  <span>Financial Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-stone-600">
                      Monthly Income
                    </span>
                    <span className="font-medium">
                      {formatCurrency(parseFloat(formData.monthly_income) || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-stone-600">
                      Monthly Expenses
                    </span>
                    <span className="font-medium">
                      {formatCurrency(
                        parseFloat(formData.monthly_expenses) || 0,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-stone-600">
                      Existing EMIs
                    </span>
                    <span className="font-medium">
                      {formatCurrency(parseFloat(formData.existing_emis) || 0)}
                    </span>
                  </div>
                  <div className="border-t pt-3 flex justify-between">
                    <span className="text-sm font-medium text-stone-900">
                      Available Income
                    </span>
                    <span
                      className={`font-bold ${ratios.availableIncome >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {formatCurrency(ratios.availableIncome)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Ratios</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-stone-600">
                      Expense Ratio
                    </span>
                    <span
                      className={`text-sm font-medium ${ratios.expenseRatio > 60 ? "text-red-600" : "text-green-600"}`}
                    >
                      {safeToFixed(ratios.expenseRatio, 1)}%
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${ratios.expenseRatio > 60 ? "bg-red-500" : "bg-green-500"}`}
                      style={{
                        width: `${Math.min(ratios.expenseRatio, 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    Recommended: Below 60%
                  </p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-stone-600">EMI Ratio</span>
                    <span
                      className={`text-sm font-medium ${ratios.emiRatio > 40 ? "text-red-600" : "text-green-600"}`}
                    >
                      {safeToFixed(ratios.emiRatio, 1)}%
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${ratios.emiRatio > 40 ? "bg-red-500" : "bg-green-500"}`}
                      style={{ width: `${Math.min(ratios.emiRatio, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    Recommended: Below 40%
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="text-center">
                  <h3 className="font-semibold text-stone-900 mb-2">
                    Ready to explore?
                  </h3>
                  <p className="text-sm text-stone-600 mb-4">
                    Once you save your profile, you can access all our
                    AI-powered tools and get personalized recommendations.
                  </p>
                  <Button
                    onClick={() => navigate("/dashboard")}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
