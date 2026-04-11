import React, { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { User, Sparkles } from "lucide-react";
import { apiEndpoints } from "../../lib/api";
import { useAuth } from "../../contexts/AuthContext";
import debug from "../../lib/debug";
import toast from "react-hot-toast";

const SimpleOnboarding = ({ onComplete, onSkip }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.full_name || "",
    age: "",
    monthly_income: "",
    monthly_expenses: "",
    existing_emis: "0",
    employment_type: "salaried",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto shadow-xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">
            Welcome to CredWise!
          </CardTitle>
          <p className="text-stone-600">Let's set up your profile</p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Age *</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, age: e.target.value }))
                }
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                min="18"
                max="100"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Monthly Income *
              </label>
              <input
                type="number"
                value={formData.monthly_income}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    monthly_income: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Monthly Expenses
              </label>
              <input
                type="number"
                value={formData.monthly_expenses}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    monthly_expenses: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                min="0"
              />
            </div>

            <div className="flex space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onSkip}
                className="flex-1"
              >
                Skip for Now
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-teal-600 hover:bg-teal-700"
              >
                {isSubmitting ? "Creating..." : "Complete Setup"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleOnboarding;
