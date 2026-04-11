import React, { useEffect, useCallback, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  TrendingUp,
  Calculator,
  CheckCircle,
  BarChart3,
  GitCompare,
  User,
  AlertCircle,
  ArrowRight,
  CreditCard,
  DollarSign,
  Target,
  Shield,
  Settings,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import {
  formatCurrency,
  getCreditScoreColor,
  getCreditScoreLabel,
  safeToFixed,
  safeDivision,
  safeCalculation,
} from "../lib/utils";
import useStore from "../store/useStore";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";
import { useAuth } from "../contexts/AuthContext";
import { useOnboarding } from "../hooks/useOnboarding";
import OnboardingWizard from "../components/onboarding/OnboardingWizard";
import SimpleOnboarding from "../components/onboarding/SimpleOnboarding";
import EmptyDashboard from "../components/dashboard/EmptyDashboard";
import ProfileReminder from "../components/onboarding/ProfileReminder";

const quickActions = [
  {
    title: "EMI Calculator",
    description: "Calculate loan EMIs with interactive sliders",
    icon: Calculator,
    href: "/emi-calculator",
    color: "bg-blue-50 text-blue-600 border-blue-200",
  },
  {
    title: "Check Eligibility",
    description: "Get instant loan eligibility assessment",
    icon: CheckCircle,
    href: "/eligibility-checker",
    color: "bg-green-50 text-green-600 border-green-200",
  },
  {
    title: "What-If Simulator",
    description: "Explore different financial scenarios",
    icon: TrendingUp,
    href: "/what-if-simulator",
    color: "bg-purple-50 text-purple-600 border-purple-200",
  },
  {
    title: "Credit Tracker",
    description: "Monitor your credit score trends",
    icon: BarChart3,
    href: "/credit-tracker",
    color: "bg-orange-50 text-orange-600 border-orange-200",
  },
  {
    title: "Compare Loans",
    description: "Compare different loan options",
    icon: GitCompare,
    href: "/loan-comparison",
    color: "bg-teal-50 text-teal-600 border-teal-200",
  },
  {
    title: "Profile Setup",
    description: "Update your financial information",
    icon: User,
    href: "/profile-setup",
    color: "bg-stone-50 text-stone-600 border-stone-200",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const {
    userProfile,
    creditScore,
    setUserProfile,
    setCreditScore,
    setLoading,
    getFinancialHealth,
    reset: resetStore,
  } = useStore();

  // Redirect admin users to admin panel
  if (user?.is_admin) {
    return <Navigate to="/admin" replace />;
  }

  const {
    isRequired: onboardingRequired,
    isLoading: onboardingLoading,
    hasProfile,
    showReminder,
    completeOnboarding,
    skipOnboarding,
    dismissReminder,
    restartOnboarding,
    checkOnboardingStatus, // Add this to force refresh
  } = useOnboarding();

  // Clear dashboard data when user changes
  useEffect(() => {
    if (user) {
      debug.log(
        "Dashboard: User changed, clearing profile data for user:",
        user.email,
      );
      // Clear any existing profile data when user changes
      setUserProfile(null);
      setCreditScore(null);

      // Force refresh of onboarding status for new user
      checkOnboardingStatus();
    }
  }, [user?.id]); // Only trigger when user ID changes, remove functions from deps

  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [aiCreditAnalysis, setAiCreditAnalysis] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  // Load dashboard data when user changes
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (!user || onboardingLoading) {
        debug.log(
          "Dashboard: Skipping data load - no user or onboarding loading",
          {
            hasUser: !!user,
            onboardingLoading,
          },
        );
        return;
      }

      debug.log("Dashboard: Starting data load", {
        userId: user.id,
        hasProfile,
        onboardingLoading,
      });

      try {
        setDashboardLoading(true);

        // Always fetch fresh profile data from backend for current user
        debug.log(
          "Dashboard: Fetching fresh profile data for user:",
          user.email,
        );
        const profileResponse = await apiEndpoints.getAllProfiles();

        let profile = null;
        if (
          profileResponse.data &&
          profileResponse.data.length > 0 &&
          isMounted
        ) {
          profile = profileResponse.data[0];
          setUserProfile(profile);
          debug.log("Dashboard: Loaded profile from backend:", profile.name);
        } else if (isMounted) {
          debug.log(
            "Dashboard: No profile found in backend for user:",
            user.email,
          );
          setUserProfile(null);
        }

        // Get credit score data
        if (profile && isMounted) {
          debug.log("Dashboard: Loading credit score for profile:", profile.id);
          try {
            const creditResponse = await apiEndpoints.getCreditScore(
              profile.id,
            );
            if (creditResponse.data && creditResponse.data.length > 0) {
              const latestScore =
                creditResponse.data[creditResponse.data.length - 1];
              debug.log(
                "Dashboard: Setting credit score from API:",
                latestScore.score,
              );
              setCreditScore(latestScore.score);
            } else if (profile.credit_score) {
              debug.log(
                "Dashboard: Setting credit score from profile:",
                profile.credit_score,
              );
              setCreditScore(profile.credit_score);
            }
          } catch (error) {
            debug.error("Error loading credit score:", error);
            if (profile.credit_score) {
              debug.log(
                "Dashboard: Setting fallback credit score from profile:",
                profile.credit_score,
              );
              setCreditScore(profile.credit_score);
            } else {
              debug.log("Dashboard: Setting default credit score: 650");
              setCreditScore(650);
            }
          }

          // Get AI recommendations
          try {
            const aiRecommendations =
              await apiEndpoints.aiPersonalizedRecommendations({
                user_profile: profile,
                credit_analysis: { credit_score: profile.credit_score || 650 },
              });
            if (isMounted) {
              setAiRecommendations(aiRecommendations.data);
            }
          } catch (error) {
            debug.error("Error loading AI recommendations:", error);
          }

          // Get AI credit analysis
          try {
            const creditAnalysis = await apiEndpoints.aiCreditAnalysis({
              user_profile: profile,
            });
            if (isMounted) {
              setAiCreditAnalysis(creditAnalysis.data);
            }
          } catch (error) {
            debug.error("Error loading AI credit analysis:", error);
          }
        }
      } catch (error) {
        debug.error("Error loading dashboard data:", error);
      } finally {
        if (isMounted) {
          setDashboardLoading(false);
          setInitialLoadComplete(true);
        }
      }
    };

    // Add a small delay to prevent rapid state changes
    const timeoutId = setTimeout(() => {
      loadData();
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [user?.id, onboardingLoading, hasProfile]); // Add hasProfile to trigger reload when profile is created

  // Handle onboarding completion
  const handleOnboardingComplete = async (profileData) => {
    debug.log("Dashboard: Onboarding completed with profile:", profileData);

    // Update local state immediately
    setUserProfile(profileData);

    // Set credit score from the profile data immediately
    if (profileData.credit_score) {
      setCreditScore(profileData.credit_score);
      debug.log(
        "Dashboard: Set credit score from new profile:",
        profileData.credit_score,
      );
    }

    // Update onboarding status
    completeOnboarding(profileData);

    // Close onboarding wizard
    setShowOnboardingWizard(false);

    // Force refresh of onboarding status and trigger data reload after a delay
    // This ensures the backend has time to process the profile creation
    setTimeout(async () => {
      debug.log("Dashboard: Refreshing onboarding status after completion");
      await checkOnboardingStatus();
      // The useEffect will trigger automatically due to hasProfile change
    }, 500); // Increased delay to ensure backend processing
  };

  // Handle onboarding skip
  const handleOnboardingSkip = () => {
    skipOnboarding();
    setShowOnboardingWizard(false);
  };

  // Handle starting onboarding
  const handleStartOnboarding = () => {
    setShowOnboardingWizard(true);
  };

  // Show onboarding wizard only if manually triggered (not forced)
  if (showOnboardingWizard) {
    return (
      <SimpleOnboarding
        onComplete={handleOnboardingComplete}
        onSkip={handleOnboardingSkip}
      />
    );
  }

  // Show loading state
  if (onboardingLoading || (dashboardLoading && !initialLoadComplete)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-stone-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Show empty dashboard if no profile data is loaded (after loading is complete)
  if (
    !onboardingLoading &&
    !dashboardLoading &&
    initialLoadComplete &&
    !userProfile
  ) {
    return (
      <EmptyDashboard
        onStartOnboarding={handleStartOnboarding}
        userName={user?.full_name || "there"}
      />
    );
  }

  // Regular dashboard with data
  const financialHealth = getFinancialHealth();
  const currentCreditScore = creditScore || 0; // Show 0 if no credit score

  // Debug logging
  debug.log("Dashboard render:", {
    user: user?.email,
    hasProfile,
    userProfile: userProfile ? "exists" : "null",
    creditScore,
    currentCreditScore,
  });

  // Create dashboard stats based on whether user has completed onboarding
  const dashboardStats = [
    {
      title: "Credit Score",
      value: userProfile && !onboardingLoading ? currentCreditScore : 0,
      label:
        userProfile && !onboardingLoading
          ? getCreditScoreLabel(currentCreditScore)
          : "Complete profile to see score",
      icon: CreditCard,
      color:
        userProfile && !onboardingLoading
          ? getCreditScoreColor(currentCreditScore)
          : "text-gray-400",
      change:
        userProfile && !onboardingLoading
          ? "+15 this month"
          : "No data available",
    },
    {
      title: "Monthly Income",
      value:
        userProfile && !onboardingLoading
          ? formatCurrency(userProfile.monthly_income)
          : formatCurrency(0),
      label:
        userProfile && !onboardingLoading
          ? userProfile.employment_type === "salaried"
            ? "Salaried Employee"
            : userProfile.employment_type
              ? userProfile.employment_type
                  .replace("_", " ")
                  .replace(/\b\w/g, (l) => l.toUpperCase())
              : "Employee"
          : "Complete profile to see income",
      icon: DollarSign, // This represents money/income, not specifically dollars
      color:
        userProfile && !onboardingLoading ? "text-green-600" : "text-gray-400",
      change:
        userProfile && !onboardingLoading
          ? "Stable income"
          : "No data available",
    },
    {
      title: "Available EMI",
      value:
        userProfile && !onboardingLoading
          ? formatCurrency(
              safeCalculation(() =>
                Math.max(
                  0,
                  (userProfile.monthly_income || 0) * 0.4 -
                    (userProfile.existing_emis || 0),
                ),
              ),
            )
          : formatCurrency(0),
      label:
        userProfile && !onboardingLoading
          ? "Max recommended EMI capacity"
          : "Complete profile to calculate",
      icon: Target,
      color:
        userProfile && !onboardingLoading ? "text-blue-600" : "text-gray-400",
      change:
        userProfile && !onboardingLoading
          ? "40% of income rule"
          : "No data available",
    },
    {
      title: "Financial Health",
      value:
        userProfile && !onboardingLoading && financialHealth
          ? `${Math.round(financialHealth.overall)}%`
          : "0%",
      label:
        userProfile && !onboardingLoading
          ? "Overall score"
          : "Complete profile for analysis",
      icon: Shield,
      color:
        userProfile && !onboardingLoading && financialHealth
          ? "text-purple-600"
          : "text-gray-400",
      change:
        userProfile && !onboardingLoading
          ? "Good standing"
          : "No data available",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Profile Reminder Banner - Show when no profile but don't block access */}
        {(!userProfile || showReminder) && (
          <div className="mb-6 p-4 bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-teal-900">
                    Complete Your Profile
                  </h3>
                  <p className="text-sm text-teal-700">
                    Set up your financial profile to get personalized insights
                    and recommendations
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                {showReminder && (
                  <button
                    onClick={dismissReminder}
                    className="px-3 py-1 text-sm text-teal-600 hover:text-teal-800"
                  >
                    Dismiss
                  </button>
                )}
                <button
                  onClick={handleStartOnboarding}
                  className="px-4 py-2 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors"
                >
                  Set Up Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-stone-900">
            Welcome back, {userProfile?.name || "Demo User"}! 👋
          </h1>
          <p className="mt-2 text-stone-600">
            Here's your financial overview and quick actions to improve your
            credit health.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {dashboardStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-stone-600">
                      {stat.title}
                    </p>
                    <p className={`text-2xl font-bold ${stat.color}`}>
                      {stat.value}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">{stat.label}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-stone-50">
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-stone-500">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {stat.change}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Financial Health Overview */}
        {userProfile && !onboardingLoading && financialHealth ? (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-primary" />
                <span>Financial Health Radar</span>
              </CardTitle>
              <CardDescription>
                Your overall financial wellness across key dimensions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Income Stability</span>
                    <span className="font-medium">
                      {Math.round(financialHealth.incomeStability)}%
                    </span>
                  </div>
                  <Progress
                    value={financialHealth.incomeStability}
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Debt Burden</span>
                    <span className="font-medium">
                      {Math.round(financialHealth.debtBurden)}%
                    </span>
                  </div>
                  <Progress
                    value={financialHealth.debtBurden}
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Spending Discipline</span>
                    <span className="font-medium">
                      {Math.round(financialHealth.spendingDiscipline)}%
                    </span>
                  </div>
                  <Progress
                    value={financialHealth.spendingDiscipline}
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Credit Behavior</span>
                    <span className="font-medium">
                      {Math.round(financialHealth.creditBehavior)}%
                    </span>
                  </div>
                  <Progress
                    value={financialHealth.creditBehavior}
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-gray-400" />
                <span>Financial Health Radar</span>
              </CardTitle>
              <CardDescription>
                Complete your profile to see your financial wellness analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Income Stability</span>
                    <span className="font-medium text-gray-400">0%</span>
                  </div>
                  <Progress value={0} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Debt Burden</span>
                    <span className="font-medium text-gray-400">0%</span>
                  </div>
                  <Progress value={0} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Spending Discipline</span>
                    <span className="font-medium text-gray-400">0%</span>
                  </div>
                  <Progress value={0} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Credit Behavior</span>
                    <span className="font-medium text-gray-400">0%</span>
                  </div>
                  <Progress value={0} className="h-2" />
                </div>
              </div>
              <div className="mt-6 text-center">
                <button
                  onClick={handleStartOnboarding}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                >
                  Complete Profile for Analysis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-heading font-semibold text-stone-900 mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} to={action.href}>
                  <Card
                    className={`feature-card hover:shadow-lg transition-all duration-300 border ${action.color.split(" ")[2]}`}
                  >
                    <CardHeader className="pb-4">
                      <div
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-lg ${action.color}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-lg">{action.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="mb-4">
                        {action.description}
                      </CardDescription>
                      <div className="flex items-center text-sm font-medium text-primary">
                        <span>Get started</span>
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recommendations Removed */}
      </div>
    </div>
  );
}
