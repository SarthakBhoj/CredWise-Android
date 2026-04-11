import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  TrendingUp,
  Sliders,
  BarChart3,
  Target,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import { Slider } from "../components/ui/slider";
import {
  formatCurrency,
  formatPercentage,
  safeToFixed,
  safeDivision,
  safeCalculation,
} from "../lib/utils";
import useStore from "../store/useStore";
import { useAuth } from "../contexts/AuthContext";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export default function WhatIfSimulator() {
  const { user } = useAuth();
  const { userProfile, setUserProfile } = useStore();

  // Load user profile when user changes
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!user) return;

      debug.log(
        "WhatIfSimulator: User changed, loading fresh profile data for user:",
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
            "WhatIfSimulator: Loaded profile from backend:",
            profile.name,
          );
        } else if (isMounted) {
          debug.log("WhatIfSimulator: No profile found for user:", user.email);
        }
      } catch (error) {
        debug.error("WhatIfSimulator: Error loading profile:", error);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // Base scenario (current situation)
  const baseScenario = useMemo(
    () => ({
      monthly_income: userProfile?.monthly_income || 75000,
      monthly_expenses: userProfile?.monthly_expenses || 35000,
      existing_emis: userProfile?.existing_emis || 5000,
      loan_amount: 500000,
      tenure_months: 36,
      credit_score: 650,
    }),
    [userProfile],
  );

  // What-if scenario (modified values)
  const [whatIfScenario, setWhatIfScenario] = useState({ ...baseScenario });

  const [baseResult, setBaseResult] = useState(null);
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comparisonData, setComparisonData] = useState([]);

  // Debounced simulation function
  const debouncedSimulate = useCallback(async () => {
    try {
      setLoading(true);

      // Get base scenario result
      const baseResponse = await apiEndpoints.simulateWhatIf(baseScenario);
      setBaseResult(baseResponse.data);

      // Get what-if scenario result
      const whatIfResponse = await apiEndpoints.simulateWhatIf(whatIfScenario);
      setWhatIfResult(whatIfResponse.data);

      // Create comparison data for charts
      setComparisonData([
        {
          scenario: "Current",
          emi: baseResponse.data.monthly_emi,
          emiRatio: baseResponse.data.emi_to_income_ratio,
          creditScore: baseScenario.credit_score,
          eligibility:
            baseResponse.data.eligibility_status === "Eligible"
              ? 100
              : baseResponse.data.eligibility_status === "Partially Eligible"
                ? 50
                : 0,
        },
        {
          scenario: "What-If",
          emi: whatIfResponse.data.monthly_emi,
          emiRatio: whatIfResponse.data.emi_to_income_ratio,
          creditScore: whatIfScenario.credit_score,
          eligibility:
            whatIfResponse.data.eligibility_status === "Eligible"
              ? 100
              : whatIfResponse.data.eligibility_status === "Partially Eligible"
                ? 50
                : 0,
        },
      ]);
    } catch (error) {
      debug.error("Error running simulation:", error);
    } finally {
      setLoading(false);
    }
  }, [baseScenario, whatIfScenario]);

  useEffect(() => {
    const timer = setTimeout(() => {
      debouncedSimulate();
    }, 500);
    return () => clearTimeout(timer);
  }, [debouncedSimulate]);

  const handleSliderChange = (field, value) => {
    setWhatIfScenario((prev) => ({ ...prev, [field]: value[0] }));
  };

  const resetToBase = () => {
    setWhatIfScenario({ ...baseScenario });
  };

  const getChangeIndicator = (baseValue, newValue, isPercentage = false) => {
    const base = Number(baseValue) || 0;
    const newVal = Number(newValue) || 0;
    const diff = newVal - base;
    const percentChange = safeDivision(diff, base) * 100;

    if (Math.abs(diff) < (isPercentage ? 0.1 : 100)) {
      return { icon: Minus, color: "text-stone-500", text: "No change" };
    }

    if (diff > 0) {
      return {
        icon: ArrowUp,
        color: "text-red-500",
        text: `+${isPercentage ? safeToFixed(diff, 1) + "%" : formatCurrency(diff)} (${safeToFixed(percentChange, 1)}%)`,
      };
    } else {
      return {
        icon: ArrowDown,
        color: "text-green-500",
        text: `${isPercentage ? safeToFixed(diff, 1) + "%" : formatCurrency(diff)} (${safeToFixed(percentChange, 1)}%)`,
      };
    }
  };

  const scenarios = [
    {
      title: "Increase Income by 20%",
      description: "See impact of salary hike or additional income",
      action: () =>
        setWhatIfScenario((prev) => ({
          ...prev,
          monthly_income: safeCalculation(
            () => baseScenario.monthly_income * 1.2,
            baseScenario.monthly_income,
          ),
        })),
    },
    {
      title: "Reduce Expenses by 15%",
      description: "Impact of cutting down monthly expenses",
      action: () =>
        setWhatIfScenario((prev) => ({
          ...prev,
          monthly_expenses: safeCalculation(
            () => baseScenario.monthly_expenses * 0.85,
            baseScenario.monthly_expenses,
          ),
        })),
    },
    {
      title: "Extend Loan Tenure",
      description: "Increase tenure to reduce EMI burden",
      action: () =>
        setWhatIfScenario((prev) => ({
          ...prev,
          tenure_months: Math.min(60, baseScenario.tenure_months + 12),
        })),
    },
    {
      title: "Improve Credit Score",
      description: "Impact of better credit score on eligibility",
      action: () =>
        setWhatIfScenario((prev) => ({
          ...prev,
          credit_score: Math.min(850, baseScenario.credit_score + 50),
        })),
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-heading font-bold text-stone-900 flex items-center justify-center space-x-2">
            <TrendingUp className="h-8 w-8 text-primary" />
            <span>What-If Financial Simulator</span>
          </h1>
          <p className="mt-2 text-stone-600 max-w-2xl mx-auto">
            Explore different financial scenarios and see how changes impact
            your loan eligibility and EMI in real-time.
          </p>
        </div>

        {/* Quick Scenarios */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-primary" />
              <span>Quick Scenarios</span>
            </CardTitle>
            <CardDescription>
              Try these common scenarios with one click
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {scenarios.map((scenario, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start space-y-2 text-left"
                  onClick={scenario.action}
                >
                  <span className="font-medium">{scenario.title}</span>
                  <span className="text-xs text-stone-600">
                    {scenario.description}
                  </span>
                </Button>
              ))}
            </div>
            <div className="mt-4 flex justify-center">
              <Button
                variant="ghost"
                onClick={resetToBase}
                className="flex items-center space-x-2"
              >
                <span>Reset to Current Situation</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Sliders className="h-5 w-5 text-primary" />
                  <span>Adjust Parameters</span>
                </CardTitle>
                <CardDescription>
                  Move sliders to see real-time impact
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Monthly Income */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Monthly Income</Label>
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(whatIfScenario.monthly_income)}
                    </span>
                  </div>
                  <Slider
                    value={[whatIfScenario.monthly_income]}
                    onValueChange={(value) =>
                      handleSliderChange("monthly_income", value)
                    }
                    max={200000}
                    min={25000}
                    step={5000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>₹25K</span>
                    <span>₹2L</span>
                  </div>
                </div>

                {/* Monthly Expenses */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Monthly Expenses</Label>
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(whatIfScenario.monthly_expenses)}
                    </span>
                  </div>
                  <Slider
                    value={[whatIfScenario.monthly_expenses]}
                    onValueChange={(value) =>
                      handleSliderChange("monthly_expenses", value)
                    }
                    max={safeCalculation(
                      () => whatIfScenario.monthly_income * 0.8,
                      50000,
                    )}
                    min={10000}
                    step={2000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>₹10K</span>
                    <span>
                      {formatCurrency(
                        safeCalculation(
                          () => whatIfScenario.monthly_income * 0.8,
                          50000,
                        ),
                      )}
                    </span>
                  </div>
                </div>

                {/* Existing EMIs */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Existing EMIs</Label>
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(whatIfScenario.existing_emis)}
                    </span>
                  </div>
                  <Slider
                    value={[whatIfScenario.existing_emis]}
                    onValueChange={(value) =>
                      handleSliderChange("existing_emis", value)
                    }
                    max={safeCalculation(
                      () => whatIfScenario.monthly_income * 0.4,
                      25000,
                    )}
                    min={0}
                    step={1000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>₹0</span>
                    <span>
                      {formatCurrency(
                        safeCalculation(
                          () => whatIfScenario.monthly_income * 0.4,
                          25000,
                        ),
                      )}
                    </span>
                  </div>
                </div>

                {/* Loan Amount */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Desired Loan Amount</Label>
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(whatIfScenario.loan_amount)}
                    </span>
                  </div>
                  <Slider
                    value={[whatIfScenario.loan_amount]}
                    onValueChange={(value) =>
                      handleSliderChange("loan_amount", value)
                    }
                    max={2000000}
                    min={100000}
                    step={50000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>₹1L</span>
                    <span>₹20L</span>
                  </div>
                </div>

                {/* Tenure */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Loan Tenure</Label>
                    <span className="text-sm font-semibold text-primary">
                      {whatIfScenario.tenure_months} months (
                      {safeToFixed(whatIfScenario.tenure_months / 12, 1)} years)
                    </span>
                  </div>
                  <Slider
                    value={[whatIfScenario.tenure_months]}
                    onValueChange={(value) =>
                      handleSliderChange("tenure_months", value)
                    }
                    max={60}
                    min={12}
                    step={6}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>1 year</span>
                    <span>5 years</span>
                  </div>
                </div>

                {/* Credit Score */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Credit Score</Label>
                    <span className="text-sm font-semibold text-primary">
                      {whatIfScenario.credit_score}
                    </span>
                  </div>
                  <Slider
                    value={[whatIfScenario.credit_score]}
                    onValueChange={(value) =>
                      handleSliderChange("credit_score", value)
                    }
                    max={850}
                    min={300}
                    step={10}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>300</span>
                    <span>850</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Comparison Cards */}
            {loading ? (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-stone-600">Running simulation...</p>
                  </div>
                </CardContent>
              </Card>
            ) : baseResult && whatIfResult ? (
              <>
                {/* Key Metrics Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Monthly EMI</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-stone-600">Current</span>
                          <span className="font-semibold">
                            {formatCurrency(baseResult.monthly_emi)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-stone-600">What-If</span>
                          <span className="font-semibold">
                            {formatCurrency(whatIfResult.monthly_emi)}
                          </span>
                        </div>
                        <div className="border-t pt-2">
                          {(() => {
                            const change = getChangeIndicator(
                              baseResult.monthly_emi,
                              whatIfResult.monthly_emi,
                            );
                            const Icon = change.icon;
                            return (
                              <div
                                className={`flex items-center space-x-2 ${change.color}`}
                              >
                                <Icon className="h-4 w-4" />
                                <span className="text-sm font-medium">
                                  {change.text}
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        EMI to Income Ratio
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-stone-600">Current</span>
                          <span className="font-semibold">
                            {formatPercentage(baseResult.emi_to_income_ratio)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-stone-600">What-If</span>
                          <span className="font-semibold">
                            {formatPercentage(whatIfResult.emi_to_income_ratio)}
                          </span>
                        </div>
                        <div className="border-t pt-2">
                          {(() => {
                            const change = getChangeIndicator(
                              baseResult.emi_to_income_ratio,
                              whatIfResult.emi_to_income_ratio,
                              true,
                            );
                            const Icon = change.icon;
                            return (
                              <div
                                className={`flex items-center space-x-2 ${change.color}`}
                              >
                                <Icon className="h-4 w-4" />
                                <span className="text-sm font-medium">
                                  {change.text}
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Eligibility Status */}
                <Card
                  className={`border-2 ${
                    whatIfResult.eligibility_status === "Eligible"
                      ? "border-green-200 bg-green-50"
                      : whatIfResult.eligibility_status === "Partially Eligible"
                        ? "border-yellow-200 bg-yellow-50"
                        : "border-red-200 bg-red-50"
                  }`}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Eligibility Status</span>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          whatIfResult.eligibility_status === "Eligible"
                            ? "bg-green-100 text-green-800"
                            : whatIfResult.eligibility_status ===
                                "Partially Eligible"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {whatIfResult.eligibility_status}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Current Scenario</h4>
                        <p
                          className={`text-sm px-3 py-1 rounded-full inline-block ${
                            baseResult.eligibility_status === "Eligible"
                              ? "bg-green-100 text-green-800"
                              : baseResult.eligibility_status ===
                                  "Partially Eligible"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {baseResult.eligibility_status}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">What-If Scenario</h4>
                        <p
                          className={`text-sm px-3 py-1 rounded-full inline-block ${
                            whatIfResult.eligibility_status === "Eligible"
                              ? "bg-green-100 text-green-800"
                              : whatIfResult.eligibility_status ===
                                  "Partially Eligible"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {whatIfResult.eligibility_status}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        <span>Scenario Comparison</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={comparisonData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="scenario" />
                          <YAxis />
                          <Tooltip
                            formatter={(value, name) => {
                              if (name === "emi")
                                return [formatCurrency(value), "Monthly EMI"];
                              if (name === "emiRatio")
                                return [
                                  `${safeToFixed(value, 1)}%`,
                                  "EMI Ratio",
                                ];
                              if (name === "creditScore")
                                return [value, "Credit Score"];
                              return [value, name];
                            }}
                          />
                          <Legend />
                          <Bar
                            dataKey="emi"
                            fill="#0F766E"
                            name="Monthly EMI"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>EMI Ratio Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={comparisonData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="scenario" />
                          <YAxis domain={[0, 50]} />
                          <Tooltip
                            formatter={(value) => [
                              `${safeToFixed(value, 1)}%`,
                              "EMI Ratio",
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="emiRatio"
                            stroke="#EA580C"
                            strokeWidth={3}
                            dot={{ fill: "#EA580C", strokeWidth: 2, r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                {/* Recommendations */}
                {whatIfResult.recommendations &&
                  whatIfResult.recommendations.length > 0 && (
                    <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                      <CardHeader>
                        <CardTitle className="text-blue-700">
                          AI Recommendations
                        </CardTitle>
                        <CardDescription>
                          Based on your what-if scenario
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {whatIfResult.recommendations.map(
                            (recommendation, index) => (
                              <div
                                key={index}
                                className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-blue-200"
                              >
                                <ArrowRight className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-blue-700 break-words min-w-0">
                                  {recommendation}
                                </p>
                              </div>
                            ),
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
