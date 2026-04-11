import React, { useState, useEffect, useCallback } from "react";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Target,
  Calendar,
  Award,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  formatNumber,
  getCreditScoreColor,
  getCreditScoreLabel,
} from "../lib/utils";
import useStore from "../store/useStore";
import { useAuth } from "../contexts/AuthContext";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";
import CreditScoreSimulator from "../components/CreditScoreSimulator";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";

const creditFactors = [
  {
    name: "Payment History",
    description: "Your track record of making payments on time",
    weight: "35%",
    tips: [
      "Pay all bills on time",
      "Set up automatic payments",
      "Pay at least minimum amounts",
    ],
  },
  {
    name: "Credit Utilization",
    description: "How much credit you use vs. your credit limits",
    weight: "30%",
    tips: [
      "Keep utilization below 30%",
      "Pay down existing balances",
      "Consider increasing credit limits",
    ],
  },
  {
    name: "Credit Age",
    description: "Length of your credit history",
    weight: "15%",
    tips: [
      "Keep old accounts open",
      "Avoid closing your oldest cards",
      "Build long-term relationships",
    ],
  },
  {
    name: "Credit Mix",
    description: "Variety of credit types you manage",
    weight: "10%",
    tips: [
      "Mix of credit cards and loans",
      "Manage different types responsibly",
      "Avoid unnecessary accounts",
    ],
  },
  {
    name: "New Credit",
    description: "Recent credit inquiries and new accounts",
    weight: "10%",
    tips: [
      "Limit hard inquiries",
      "Space out credit applications",
      "Only apply when necessary",
    ],
  },
];

const scoreRanges = [
  {
    range: "300-579",
    label: "Poor",
    color: "#EF4444",
    description: "Significant improvement needed",
  },
  {
    range: "580-669",
    label: "Fair",
    color: "#F59E0B",
    description: "Below average, room for improvement",
  },
  {
    range: "670-739",
    label: "Good",
    color: "#10B981",
    description: "Above average, good standing",
  },
  {
    range: "740-799",
    label: "Very Good",
    color: "#059669",
    description: "Well above average",
  },
  {
    range: "800-850",
    label: "Excellent",
    color: "#047857",
    description: "Exceptional credit health",
  },
];

export default function CreditTracker() {
  const { user } = useAuth();
  const { userProfile, setUserProfile } = useStore();

  // Load user profile when user changes
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!user) return;

      debug.log(
        "CreditTracker: User changed, loading fresh profile data for user:",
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
          debug.log(
            "CreditTracker: Loaded profile from backend:",
            profile.name,
          );
        } else if (isMounted) {
          debug.log("CreditTracker: No profile found for user:", user.email);
        }
      } catch (error) {
        debug.error("CreditTracker: Error loading profile:", error);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);
  const [creditHistory, setCreditHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentScore, setCurrentScore] = useState(650);
  const [scoreFactors, setScoreFactors] = useState({});

  const loadCreditData = useCallback(async () => {
    try {
      setLoading(true);

      // Only load data if we have a user profile
      if (!userProfile) {
        debug.log(
          "CreditTracker: No user profile available, skipping data load",
        );
        setLoading(false);
        return;
      }

      // Use existing profile from store
      const profile = userProfile;

      if (profile) {
        const response = await apiEndpoints.getCreditScore(profile.id);
        if (response.data && response.data.length > 0) {
          debug.log(
            "CreditTracker: Received credit score data:",
            response.data,
          );
          setCreditHistory(response.data);
          const latest = response.data[response.data.length - 1];
          setCurrentScore(latest.score);
          setScoreFactors(latest.factors);
        }
      }
    } catch (error) {
      debug.error("Error loading credit data:", error);
      // Use mock data for demo
      const mockData = generateMockCreditHistory();
      debug.log("CreditTracker: Using mock credit data:", mockData);
      setCreditHistory(mockData);
      setCurrentScore(mockData[mockData.length - 1].score);
      setScoreFactors(mockData[mockData.length - 1].factors);
    } finally {
      setLoading(false);
    }
  }, [userProfile]);

  useEffect(() => {
    loadCreditData();
  }, [loadCreditData]);

  const generateMockCreditHistory = () => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const baseScore = 620;

    return months.slice(0, 6).map((month, index) => ({
      month,
      score: baseScore + index * 8 + Math.random() * 10,
      factors: {
        payment_history: index < 2 ? "Fair" : index < 4 ? "Good" : "Excellent",
        credit_utilization: "Low",
        credit_age: "Moderate",
      },
    }));
  };

  const getScoreChange = () => {
    if (creditHistory.length < 2) return { change: 0, trend: "stable" };

    const current = creditHistory[creditHistory.length - 1].score;
    const previous = creditHistory[creditHistory.length - 2].score;
    const change = current - previous;

    return {
      change: Math.abs(change),
      trend: change > 0 ? "up" : change < 0 ? "down" : "stable",
    };
  };

  const scoreChange = getScoreChange();
  const currentRange = scoreRanges.find((range) => {
    const [min, max] = range.range.split("-").map(Number);
    return currentScore >= min && currentScore <= max;
  });

  // Prepare radar chart data
  const radarData = [
    {
      factor: "Payment History",
      score:
        scoreFactors.payment_history === "Excellent"
          ? 90
          : scoreFactors.payment_history === "Good"
            ? 75
            : 60,
    },
    {
      factor: "Credit Utilization",
      score:
        scoreFactors.credit_utilization === "Low"
          ? 85
          : scoreFactors.credit_utilization === "Medium"
            ? 65
            : 45,
    },
    {
      factor: "Credit Age",
      score:
        scoreFactors.credit_age === "Long"
          ? 80
          : scoreFactors.credit_age === "Moderate"
            ? 65
            : 50,
    },
    { factor: "Credit Mix", score: 70 },
    { factor: "New Credit", score: 75 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-stone-600">Loading your credit data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-heading font-bold text-stone-900 flex items-center justify-center space-x-2">
            <BarChart3 className="h-8 w-8 text-primary" />
            <span>Credit Score Tracker</span>
          </h1>
          <p className="mt-2 text-stone-600 max-w-2xl mx-auto">
            Monitor your credit health with detailed insights and personalized
            improvement recommendations.
          </p>
        </div>

        {/* Current Score Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Credit Score Card */}
          <Card className="lg:col-span-1 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <CardHeader className="text-center">
              <CardTitle>Current Credit Score</CardTitle>
              <CardDescription>
                Simulated score for demonstration
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="relative">
                <div
                  className={`text-6xl font-bold mb-2 ${getCreditScoreColor(currentScore)}`}
                >
                  {formatNumber(currentScore)}
                </div>
                <div
                  className={`text-lg font-semibold mb-4 ${getCreditScoreColor(currentScore)}`}
                >
                  {getCreditScoreLabel(currentScore)}
                </div>

                {scoreChange.trend !== "stable" && (
                  <div
                    className={`flex items-center justify-center space-x-2 ${
                      scoreChange.trend === "up"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {scoreChange.trend === "up" ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    <span className="text-sm font-medium">
                      {scoreChange.trend === "up" ? "+" : "-"}
                      {formatNumber(scoreChange.change)} this month
                    </span>
                  </div>
                )}
              </div>

              {currentRange && (
                <div
                  className="mt-6 p-4 rounded-lg"
                  style={{ backgroundColor: `${currentRange.color}20` }}
                >
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: currentRange.color }}
                    />
                    <span
                      className="font-medium"
                      style={{ color: currentRange.color }}
                    >
                      {currentRange.label} ({currentRange.range})
                    </span>
                  </div>
                  <p className="text-sm text-stone-600">
                    {currentRange.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Score Trend Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span>Credit Score Trend</span>
              </CardTitle>
              <CardDescription>
                Your credit score progression over the last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent>
              {debug.log("CreditTracker: Chart data:", creditHistory)}
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={creditHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[580, 750]} />
                  <Tooltip
                    formatter={(value) => [formatNumber(value), "Credit Score"]}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#0F766E"
                    strokeWidth={3}
                    dot={{ fill: "#0F766E", strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Credit Factors Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Radar Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-primary" />
                <span>Credit Health Radar</span>
              </CardTitle>
              <CardDescription>
                Visual breakdown of credit score factors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="factor" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#0F766E"
                    fill="#0F766E"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Score Ranges */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-primary" />
                <span>Credit Score Ranges</span>
              </CardTitle>
              <CardDescription>
                Understanding different credit score categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scoreRanges.map((range, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      currentScore >= parseInt(range.range.split("-")[0]) &&
                      currentScore <= parseInt(range.range.split("-")[1])
                        ? "border-primary bg-primary/5"
                        : "border-stone-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: range.color }}
                        />
                        <span className="font-semibold">{range.label}</span>
                        <span className="text-sm text-stone-500">
                          ({range.range})
                        </span>
                      </div>
                      {currentScore >= parseInt(range.range.split("-")[0]) &&
                        currentScore <= parseInt(range.range.split("-")[1]) && (
                          <CheckCircle className="h-5 w-5 text-primary" />
                        )}
                    </div>
                    <p className="text-sm text-stone-600">
                      {range.description}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Credit Factors Detailed */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              <span>Credit Score Factors</span>
            </CardTitle>
            <CardDescription>
              Understanding what impacts your credit score and how to improve
              each factor
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {creditFactors.map((factor, index) => (
                <div
                  key={index}
                  className="p-6 border border-stone-200 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-stone-900">
                      {factor.name}
                    </h3>
                    <span className="text-sm font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                      {factor.weight}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 mb-4">
                    {factor.description}
                  </p>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-stone-900">
                      Improvement Tips:
                    </h4>
                    <ul className="space-y-1">
                      {factor.tips.map((tip, tipIndex) => (
                        <li
                          key={tipIndex}
                          className="text-xs text-stone-600 flex items-start space-x-2"
                        >
                          <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Credit Score Simulation */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span>Credit Score Simulation</span>
            </CardTitle>
            <CardDescription>
              See how your monthly financial behavior affects your credit score
              over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreditScoreSimulator
              userProfile={userProfile}
              currentScore={currentScore}
              onScoreUpdate={(newScore) => {
                setCurrentScore(newScore);
                // Reload credit data to show updated history
                loadCreditData();
              }}
            />
          </CardContent>
        </Card>

        {/* Action Items */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-primary" />
              <span>Recommended Actions</span>
            </CardTitle>
            <CardDescription>
              Personalized steps to improve your credit score based on your
              current profile
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-stone-900 mb-3">
                  Short-term (1-3 months)
                </h3>

                <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-900">
                      Pay all bills on time
                    </h4>
                    <p className="text-sm text-green-700">
                      Set up automatic payments to ensure no missed payments
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <Target className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900">
                      Reduce credit utilization
                    </h4>
                    <p className="text-sm text-blue-700">
                      Pay down existing balances to below 30% of credit limits
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <AlertCircle className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-purple-900">
                      Check credit report
                    </h4>
                    <p className="text-sm text-purple-700">
                      Review for errors and dispute any inaccuracies
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-stone-900 mb-3">
                  Long-term (6-12 months)
                </h3>

                <div className="flex items-start space-x-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <TrendingUp className="h-5 w-5 text-orange-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-orange-900">
                      Build credit history
                    </h4>
                    <p className="text-sm text-orange-700">
                      Keep old accounts open and maintain consistent usage
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-teal-50 rounded-lg border border-teal-200">
                  <Award className="h-5 w-5 text-teal-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-teal-900">
                      Diversify credit mix
                    </h4>
                    <p className="text-sm text-teal-700">
                      Consider different types of credit if managed responsibly
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-stone-50 rounded-lg border border-stone-200">
                  <Calendar className="h-5 w-5 text-stone-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-stone-900">
                      Monitor regularly
                    </h4>
                    <p className="text-sm text-stone-700">
                      Check your credit score monthly and track improvements
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
