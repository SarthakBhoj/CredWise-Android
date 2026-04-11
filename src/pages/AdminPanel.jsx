import React, { useState, useEffect } from "react";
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
import { Settings, Users, TrendingUp, AlertCircle, Shield } from "lucide-react";
import { apiEndpoints } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import debug from "../lib/debug";
import toast from "react-hot-toast";

export default function AdminPanel() {
  const { user } = useAuth();
  const [userProfiles, setUserProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newCreditScore, setNewCreditScore] = useState("");

  // Check if user is admin
  if (!user?.is_admin) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-stone-900 mb-2">
              Access Denied
            </h1>
            <p className="text-stone-600 mb-6">
              You need administrator privileges to access this page.
            </p>
            <p className="text-sm text-stone-500">
              Please contact an administrator if you believe you should have
              access.
            </p>
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    loadUserProfiles();
  }, []);

  const loadUserProfiles = async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.getAdminProfiles();
      setUserProfiles(response.data.profiles || []);
    } catch (error) {
      debug.error("Error loading user profiles:", error);
      toast.error("Failed to load user profiles");
    } finally {
      setLoading(false);
    }
  };

  const updateCreditScore = async () => {
    if (!selectedUser || !newCreditScore) {
      toast.error("Please select a user and enter a credit score");
      return;
    }

    const score = parseInt(newCreditScore);
    if (score < 300 || score > 850) {
      toast.error("Credit score must be between 300 and 850");
      return;
    }

    try {
      setUpdating(true);
      await apiEndpoints.setUserCreditScore({
        user_id: selectedUser.user_id,
        credit_score: score,
      });

      toast.success(
        `Credit score updated to ${score} for ${selectedUser.name}`,
      );

      // Refresh the profiles
      await loadUserProfiles();

      // Reset form
      setSelectedUser(null);
      setNewCreditScore("");
    } catch (error) {
      debug.error("Error updating credit score:", error);
      toast.error("Failed to update credit score");
    } finally {
      setUpdating(false);
    }
  };

  const getCreditScoreColor = (score) => {
    if (score >= 750) return "text-green-600";
    if (score >= 700) return "text-blue-600";
    if (score >= 650) return "text-yellow-600";
    return "text-red-600";
  };

  const getCreditScoreLabel = (score) => {
    if (score >= 750) return "Excellent";
    if (score >= 700) return "Good";
    if (score >= 650) return "Fair";
    return "Poor";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-stone-600">Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-stone-900 flex items-center space-x-2">
            <Settings className="h-8 w-8 text-primary" />
            <span>Admin Panel</span>
          </h1>
          <p className="mt-2 text-stone-600">
            Manage user profiles and credit scores for demonstration purposes
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Profiles List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-primary" />
                <span>User Profiles</span>
              </CardTitle>
              <CardDescription>
                All registered users and their current credit scores
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userProfiles.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                  <p className="text-stone-600">No user profiles found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userProfiles.map((profile) => (
                    <div
                      key={profile.user_id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedUser?.user_id === profile.user_id
                          ? "border-primary bg-primary/5"
                          : "border-stone-200 hover:border-stone-300"
                      }`}
                      onClick={() => setSelectedUser(profile)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-stone-900">
                            {profile.name}
                          </h3>
                          <p className="text-sm text-stone-500">
                            {profile.email}
                          </p>
                          <p className="text-xs text-stone-400">
                            Income: ₹
                            {profile.monthly_income?.toLocaleString() || "N/A"}
                          </p>
                        </div>
                        <div className="text-right">
                          <div
                            className={`text-2xl font-bold ${getCreditScoreColor(profile.credit_score)}`}
                          >
                            {profile.credit_score || "N/A"}
                          </div>
                          <div
                            className={`text-sm ${getCreditScoreColor(profile.credit_score)}`}
                          >
                            {profile.credit_score
                              ? getCreditScoreLabel(profile.credit_score)
                              : "No Score"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Credit Score Update */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span>Update Credit Score</span>
              </CardTitle>
              <CardDescription>
                Manually set credit scores for demonstration and testing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedUser ? (
                <div className="space-y-6">
                  <div className="p-4 bg-stone-50 rounded-lg">
                    <h3 className="font-medium text-stone-900 mb-2">
                      Selected User
                    </h3>
                    <p className="text-sm text-stone-600">
                      {selectedUser.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {selectedUser.email}
                    </p>
                    <p className="text-sm text-stone-600 mt-2">
                      Current Score:{" "}
                      <span
                        className={`font-bold ${getCreditScoreColor(selectedUser.credit_score)}`}
                      >
                        {selectedUser.credit_score || "N/A"}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="creditScore">New Credit Score</Label>
                      <Input
                        id="creditScore"
                        type="number"
                        min="300"
                        max="850"
                        value={newCreditScore}
                        onChange={(e) => setNewCreditScore(e.target.value)}
                        placeholder="Enter score (300-850)"
                        className="mt-1"
                      />
                      <p className="text-xs text-stone-500 mt-1">
                        Valid range: 300 (Poor) to 850 (Excellent)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewCreditScore("580")}
                      >
                        Poor (580)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewCreditScore("650")}
                      >
                        Fair (650)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewCreditScore("720")}
                      >
                        Good (720)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewCreditScore("780")}
                      >
                        Excellent (780)
                      </Button>
                    </div>

                    <Button
                      onClick={updateCreditScore}
                      disabled={updating || !newCreditScore}
                      className="w-full"
                    >
                      {updating ? "Updating..." : "Update Credit Score"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                  <p className="text-stone-600">
                    Select a user to update their credit score
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>How Credit Score Simulation Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-stone-900 mb-2">
                  Current Behavior
                </h3>
                <ul className="text-sm text-stone-600 space-y-1">
                  <li>
                    • Credit scores are generated once during profile creation
                  </li>
                  <li>• Scores remain persistent until manually changed</li>
                  <li>
                    • Based on income, debt ratio, age, and employment type
                  </li>
                  <li>• Typical range: 620-750 for most users</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-stone-900 mb-2">
                  Admin Controls
                </h3>
                <ul className="text-sm text-stone-600 space-y-1">
                  <li>• Manually override any user's credit score</li>
                  <li>• Changes are immediately reflected in the app</li>
                  <li>• Score history is tracked for audit purposes</li>
                  <li>• Use preset buttons for common score ranges</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
