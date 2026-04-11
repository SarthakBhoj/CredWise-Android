import React, { useState, useEffect, useCallback } from "react";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Minus,
  BarChart3,
  Target,
  Lightbulb,
  Clock,
  DollarSign,
  CreditCard,
  Home,
  Car,
  Briefcase,
  Calendar,
  Percent,
  Shield,
  TrendingUpIcon,
  Info,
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
import { Input } from "../components/ui/input";
import { Slider } from "../components/ui/slider";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { formatCurrency, formatPercentage } from "../lib/utils";
import "../styles/markdown.css";
import useStore from "../store/useStore";
import { useAuth } from "../contexts/AuthContext";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";

const FINANCIAL_ACTIONS = {
  missed_emi: {
    name: "Missed EMI Payments",
    icon: XCircle,
    color: "text-red-500",
    description: "Impact of missing EMI payments",
    params: [
      {
        key: "missed_count",
        label: "Number of Missed EMIs",
        type: "slider",
        min: 1,
        max: 5,
        step: 1,
        default: 1,
      },
    ],
  },
  timely_payments: {
    name: "Timely Payments",
    icon: CheckCircle,
    color: "text-teal-500",
    description: "Benefit of consistent on-time payments",
    params: [
      {
        key: "payment_months",
        label: "Months of Timely Payments",
        type: "slider",
        min: 3,
        max: 24,
        step: 3,
        default: 6,
      },
    ],
  },
  credit_utilization: {
    name: "Credit Utilization Change",
    icon: CreditCard,
    color: "text-blue-500",
    description: "Change in credit card usage percentage",
    params: [
      {
        key: "new_utilization",
        label: "New Utilization Percentage",
        type: "slider",
        min: 0,
        max: 100,
        step: 5,
        default: 30,
      },
    ],
  },
  new_loan: {
    name: "New Loan Application",
    icon: DollarSign,
    color: "text-purple-500",
    description: "Taking a new loan",
    params: [
      {
        key: "loan_type",
        label: "Loan Type",
        type: "select",
        options: [
          { value: "personal", label: "Personal Loan" },
          { value: "home", label: "Home Loan" },
          { value: "car", label: "Car Loan" },
        ],
        default: "personal",
      },
      {
        key: "loan_amount",
        label: "Loan Amount",
        type: "input",
        inputType: "number",
        default: 500000,
      },
    ],
  },
  card_closure: {
    name: "Credit Card Closure",
    icon: CreditCard,
    color: "text-orange-500",
    description: "Closing an existing credit card",
    params: [
      {
        key: "card_age_years",
        label: "Card Age (Years)",
        type: "slider",
        min: 1,
        max: 10,
        step: 1,
        default: 3,
      },
    ],
  },
  loan_prepayment: {
    name: "Loan Prepayment",
    icon: Target,
    color: "text-teal-500",
    description: "Making partial loan prepayment",
    params: [
      {
        key: "prepayment_amount",
        label: "Prepayment Amount",
        type: "input",
        inputType: "number",
        default: 100000,
      },
    ],
  },
  income_change: {
    name: "Income Change",
    icon: Briefcase,
    color: "text-indigo-500",
    description: "Salary increase or decrease",
    params: [
      {
        key: "income_change_percent",
        label: "Income Change (%)",
        type: "slider",
        min: -50,
        max: 100,
        step: 5,
        default: 20,
      },
    ],
  },
  emi_burden_change: {
    name: "EMI Burden Change",
    icon: Calendar,
    color: "text-pink-500",
    description: "Change in total monthly EMI burden",
    params: [
      {
        key: "emi_change_percent",
        label: "EMI Change (%)",
        type: "slider",
        min: -50,
        max: 100,
        step: 5,
        default: 10,
      },
    ],
  },
  tenure_change: {
    name: "Loan Tenure Change",
    icon: Clock,
    color: "text-amber-500",
    description: "Modifying existing loan tenure",
    params: [
      {
        key: "new_tenure_months",
        label: "New Tenure (Months)",
        type: "slider",
        min: 12,
        max: 84,
        step: 6,
        default: 36,
      },
    ],
  },
};

export default function CreditImpactSimulator() {
  const { user } = useAuth();
  const { userProfile, setUserProfile } = useStore();

  // State management
  const [selectedAction, setSelectedAction] = useState("");
  const [actionParams, setActionParams] = useState({});
  const [simulationResult, setSimulationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentCreditScore, setCurrentCreditScore] = useState(650);

  // Load user profile
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!user) return;

      try {
        const profileResponse = await apiEndpoints.getAllProfiles();
        if (
          profileResponse.data &&
          profileResponse.data.length > 0 &&
          isMounted
        ) {
          const profile = profileResponse.data[0];
          setUserProfile(profile);
          setCurrentCreditScore(profile.credit_score || 650);
          debug.log("CreditImpactSimulator: Loaded profile:", profile.name);
        }
      } catch (error) {
        debug.error("CreditImpactSimulator: Error loading profile:", error);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // Initialize action parameters when action changes
  useEffect(() => {
    if (selectedAction && FINANCIAL_ACTIONS[selectedAction]) {
      const action = FINANCIAL_ACTIONS[selectedAction];
      const initialParams = {};
      action.params.forEach((param) => {
        initialParams[param.key] = param.default;
      });
      setActionParams(initialParams);
    }
  }, [selectedAction]);

  // Simulate credit impact
  const runSimulation = useCallback(async () => {
    if (!selectedAction || !userProfile) return;

    setLoading(true);
    try {
      // Create simulation request based on selected action and parameters
      const simulationData = {
        action_type: selectedAction,
        parameters: actionParams,
        current_credit_score: currentCreditScore,
        user_profile: {
          monthly_income: userProfile.monthly_income || 75000,
          monthly_expenses: userProfile.monthly_expenses || 35000,
          existing_emis: userProfile.existing_emis || 5000,
          age: userProfile.age || 30,
          employment_type: userProfile.employment_type || "salaried",
        },
      };

      // Call the actual API endpoint
      try {
        const response =
          await apiEndpoints.simulateCreditImpact(simulationData);
        setSimulationResult(response.data);
        debug.log("Credit impact simulation completed:", response.data);
      } catch (apiError) {
        debug.warn("API call failed, using mock simulation:", apiError);
        // Fallback to mock simulation if API fails
        const mockResult = simulateCreditImpact(simulationData);
        setSimulationResult(mockResult);
        debug.log("Mock credit impact simulation completed:", mockResult);
      }
    } catch (error) {
      debug.error("Error running credit impact simulation:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedAction, actionParams, currentCreditScore, userProfile]);

  // Mock simulation function (replace with actual API call)
  const simulateCreditImpact = (data) => {
    const { action_type, parameters, current_credit_score } = data;
    let scoreChange = 0;
    let recoveryMonths = 0;
    let confidence = 85;
    let riskLevel = "Low";

    // Calculate impact based on action type
    switch (action_type) {
      case "missed_emi":
        scoreChange = -15 * parameters.missed_count;
        recoveryMonths = parameters.missed_count * 6;
        riskLevel = "High";
        confidence = 90;
        break;
      case "timely_payments":
        scoreChange = Math.min(25, parameters.payment_months * 2);
        recoveryMonths = 0;
        riskLevel = "Low";
        confidence = 85;
        break;
      case "credit_utilization":
        const currentUtil = 45; // Assume current utilization
        const utilDiff = parameters.new_utilization - currentUtil;
        scoreChange = -utilDiff * 0.8;
        recoveryMonths = Math.abs(utilDiff) > 20 ? 3 : 1;
        riskLevel = parameters.new_utilization > 70 ? "High" : "Low";
        break;
      case "new_loan":
        scoreChange = parameters.loan_type === "home" ? -5 : -15;
        recoveryMonths = parameters.loan_type === "home" ? 2 : 4;
        riskLevel = "Medium";
        break;
      case "card_closure":
        scoreChange = -parameters.card_age_years * 3;
        recoveryMonths = parameters.card_age_years * 2;
        riskLevel = "Medium";
        break;
      case "loan_prepayment":
        scoreChange = Math.min(20, parameters.prepayment_amount / 50000);
        recoveryMonths = 0;
        riskLevel = "Low";
        break;
      case "income_change":
        scoreChange = parameters.income_change_percent > 0 ? 10 : -5;
        recoveryMonths = parameters.income_change_percent < 0 ? 6 : 0;
        riskLevel = parameters.income_change_percent < -20 ? "High" : "Low";
        break;
      case "emi_burden_change":
        scoreChange = -parameters.emi_change_percent * 0.3;
        recoveryMonths = parameters.emi_change_percent > 30 ? 8 : 2;
        riskLevel = parameters.emi_change_percent > 30 ? "High" : "Medium";
        break;
      case "tenure_change":
        scoreChange = parameters.new_tenure_months > 36 ? -5 : 5;
        recoveryMonths = 2;
        riskLevel = "Low";
        break;
      default:
        scoreChange = 0;
    }

    const newScore = Math.max(
      500,
      Math.min(850, current_credit_score + scoreChange),
    );

    return {
      current_score: current_credit_score,
      predicted_score: newScore,
      score_change: scoreChange,
      confidence_range: {
        min: newScore - 15,
        max: newScore + 15,
      },
      confidence_percentage: confidence,
      risk_level: riskLevel,
      recovery_timeline: recoveryMonths,
      loan_eligibility: {
        before:
          current_credit_score >= 650
            ? "Eligible"
            : current_credit_score >= 600
              ? "Partially Eligible"
              : "Not Eligible",
        after:
          newScore >= 650
            ? "Eligible"
            : newScore >= 600
              ? "Partially Eligible"
              : "Not Eligible",
      },
      explanation: generateExplanation(action_type, parameters, scoreChange),
      assumptions: [
        "Credit score calculation based on industry-standard models",
        "Individual results may vary based on complete credit history",
        "Timeline estimates are approximate and depend on overall financial behavior",
        "Other factors like payment history and credit mix also influence scores",
      ],
      detailed_metrics: {
        max_loan_before: current_credit_score * 500,
        max_loan_after: newScore * 500,
        interest_rate_before:
          current_credit_score >= 750
            ? 10
            : current_credit_score >= 650
              ? 12
              : 15,
        interest_rate_after: newScore >= 750 ? 10 : newScore >= 650 ? 12 : 15,
        risk_level_before: current_credit_score >= 700 ? "LOW" : "MEDIUM",
        risk_level_after: newScore >= 700 ? "LOW" : "MEDIUM",
      },
      recovery_conditions: [
        "Make all future payments on time",
        "Avoid any additional missed payments",
        "Consider setting up auto-pay to prevent future misses",
        "Monitor credit report regularly for accuracy",
      ].concat(
        recoveryMonths > 12
          ? ["Consider credit counseling for faster recovery"]
          : [],
      ),
    };
  };

  const generateExplanation = (actionType, params, scoreChange) => {
    // Format action name for display (same as backend)
    const actionNames = {
      missed_emi: "Missed EMI",
      timely_payments: "Timely Payments",
      credit_utilization: "Credit Utilization Change",
      new_loan: "New Loan Application",
      card_closure: "Credit Card Closure",
      loan_prepayment: "Loan Prepayment",
      income_change: "Income Change",
      emi_burden_change: "EMI Burden Change",
      tenure_change: "Loan Tenure Change",
    };

    const actionDisplayName =
      actionNames[actionType] ||
      actionType.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
    const impact =
      scoreChange > 0 ? "positive" : scoreChange < 0 ? "negative" : "neutral";

    let explanation = `**${actionDisplayName}** typically has a ${impact} impact on credit scores. `;

    switch (actionType) {
      case "missed_emi":
        explanation += `Missing ${params.missed_count} EMI payment(s) can significantly damage your credit score as payment history is the most important factor (35% weightage). Each missed payment can reduce your score by 10-20 points.`;
        break;
      case "timely_payments":
        explanation += `Consistent on-time payments over ${params.payment_months} months demonstrates financial responsibility and gradually improves your credit score. Payment history improvements take time but have lasting positive effects.`;
        break;
      case "credit_utilization":
        explanation += `Changing credit utilization to ${params.new_utilization}% affects your credit score as utilization ratio accounts for 30% of the score calculation. Keeping utilization below 30% is generally recommended.`;
        break;
      case "new_loan":
        explanation += `Taking a new ${params.loan_type} loan creates a hard inquiry and increases your debt burden temporarily. The impact varies by loan type - home loans typically have less negative impact than personal loans.`;
        break;
      case "card_closure":
        explanation += `Closing a ${params.card_age_years}-year-old credit card reduces your available credit and can impact your credit history length. Older cards contribute more to your credit age.`;
        break;
      case "loan_prepayment":
        explanation += `Making a prepayment of ₹${params.prepayment_amount?.toLocaleString()} demonstrates good financial management and can positively impact your credit score by reducing your debt burden.`;
        break;
      case "income_change":
        explanation += `A ${params.income_change_percent}% change in income affects your debt-to-income ratio, which indirectly influences your creditworthiness and borrowing capacity.`;
        break;
      case "emi_burden_change":
        explanation += `Changing your EMI burden by ${params.emi_change_percent}% affects your debt-to-income ratio. Higher EMI burden can strain your finances and impact credit score.`;
        break;
      case "tenure_change":
        explanation += `Modifying loan tenure to ${params.new_tenure_months} months changes your EMI amount and debt profile, which can have a minor impact on your credit score.`;
        break;
      default:
        explanation +=
          "This action will impact various factors that contribute to your credit score calculation.";
    }

    return explanation;
  };

  const handleParamChange = (paramKey, value) => {
    setActionParams((prev) => ({
      ...prev,
      [paramKey]: value,
    }));
  };

  const resetSimulation = () => {
    setSelectedAction("");
    setActionParams({});
    setSimulationResult(null);
  };

  const getScoreChangeColor = (change) => {
    if (change > 0) return "text-teal-600";
    if (change < 0) return "text-red-600";
    return "text-stone-600";
  };

  const getScoreChangeIcon = (change) => {
    if (change > 0) return ArrowUp;
    if (change < 0) return ArrowDown;
    return Minus;
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case "Low":
        return "bg-teal-100 text-teal-800";
      case "Medium":
        return "bg-yellow-100 text-yellow-800";
      case "High":
        return "bg-red-100 text-red-800";
      default:
        return "bg-stone-100 text-stone-800";
    }
  };

  // Simple markdown renderer for AI explanations
  const renderMarkdown = (text) => {
    if (!text) return "";

    // Convert **text** to <strong>text</strong>
    const withBold = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

    // Convert *text* to <em>text</em>
    const withItalic = withBold.replace(/\*(.*?)\*/g, "<em>$1</em>");

    return withItalic;
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-2xl mb-4">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-heading font-bold text-foreground mb-2">
            Credit Impact Simulator
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Preview how financial decisions might affect your credit score and
            loan eligibility
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Simulation Setup */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-primary" />
                  <span>Simulation Setup</span>
                </CardTitle>
                <CardDescription>
                  Select a financial decision to analyze its impact
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current Credit Score */}
                <div className="space-y-2">
                  <Label>Current Credit Score</Label>
                  <div className="flex items-center space-x-3">
                    <Input
                      type="number"
                      value={currentCreditScore}
                      onChange={(e) =>
                        setCurrentCreditScore(Number(e.target.value))
                      }
                      min={500}
                      max={850}
                      className="flex-1"
                    />
                    <Badge variant="outline" className="text-primary">
                      {currentCreditScore >= 750
                        ? "Excellent"
                        : currentCreditScore >= 700
                          ? "Good"
                          : currentCreditScore >= 650
                            ? "Fair"
                            : "Poor"}
                    </Badge>
                  </div>
                </div>

                {/* Financial Action Selection */}
                <div className="space-y-2">
                  <Label>Financial Decision</Label>
                  <select
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select a financial action</option>
                    {Object.entries(FINANCIAL_ACTIONS).map(([key, action]) => (
                      <option key={key} value={key}>
                        {action.name}
                      </option>
                    ))}
                  </select>
                  {selectedAction && (
                    <p className="text-sm text-muted-foreground">
                      {FINANCIAL_ACTIONS[selectedAction].description}
                    </p>
                  )}
                </div>

                {/* Dynamic Parameters */}
                {selectedAction &&
                  FINANCIAL_ACTIONS[selectedAction].params.map((param) => (
                    <div key={param.key} className="space-y-2">
                      <Label>{param.label}</Label>
                      {param.type === "slider" && (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">
                              {param.min}
                            </span>
                            <span className="text-sm font-semibold text-primary">
                              {actionParams[param.key] || param.default}
                              {param.key.includes("percent") && "%"}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {param.max}
                            </span>
                          </div>
                          <Slider
                            value={[actionParams[param.key] || param.default]}
                            onValueChange={(value) =>
                              handleParamChange(param.key, value[0])
                            }
                            min={param.min}
                            max={param.max}
                            step={param.step}
                            className="w-full"
                          />
                        </div>
                      )}
                      {param.type === "select" && (
                        <select
                          value={actionParams[param.key] || param.default}
                          onChange={(e) =>
                            handleParamChange(param.key, e.target.value)
                          }
                          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {param.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      )}
                      {param.type === "input" && (
                        <Input
                          type={param.inputType}
                          value={actionParams[param.key] || param.default}
                          onChange={(e) =>
                            handleParamChange(
                              param.key,
                              param.inputType === "number"
                                ? Number(e.target.value)
                                : e.target.value,
                            )
                          }
                          placeholder={`Enter ${param.label.toLowerCase()}`}
                        />
                      )}
                    </div>
                  ))}

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <Button
                    onClick={runSimulation}
                    disabled={!selectedAction || loading}
                    className="flex-1"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <BarChart3 className="h-4 w-4 mr-2" />
                    )}
                    Run Simulation
                  </Button>
                  <Button variant="outline" onClick={resetSimulation}>
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-6">
            {loading && (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">
                      Analyzing impact...
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {simulationResult && !loading && (
              <>
                {/* Simulation Analysis Header */}
                <Card className="bg-gradient-to-r from-teal-50 to-teal-100 border-teal-200">
                  <CardContent className="py-6">
                    <div className="text-center">
                      <h2 className="text-xl font-bold text-teal-700 mb-3">
                        SIMULATION ANALYSIS
                      </h2>
                      <p className="text-lg font-semibold text-teal-600 uppercase tracking-wide">
                        {selectedAction && FINANCIAL_ACTIONS[selectedAction]
                          ? FINANCIAL_ACTIONS[selectedAction].name.toUpperCase()
                          : "FINANCIAL DECISION ANALYSIS"}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Credit Score Impact */}
                <Card className="border-2 border-primary/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">
                        Credit Score Impact
                      </CardTitle>
                      <Badge
                        className={`${
                          simulationResult.score_change < 0
                            ? "bg-red-100 text-red-800"
                            : simulationResult.score_change > 0
                              ? "bg-teal-100 text-teal-800"
                              : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {simulationResult.score_change < 0
                          ? "NEGATIVE IMPACT"
                          : simulationResult.score_change > 0
                            ? "POSITIVE IMPACT"
                            : "NO IMPACT"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Bar Chart Visualization */}
                      <div className="lg:col-span-2">
                        <div className="flex items-end justify-center space-x-8 mb-6">
                          {/* Current Score Bar */}
                          <div className="text-center">
                            <div className="relative">
                              <div
                                className="w-20 bg-teal-500 rounded-t-lg flex items-end justify-center text-white font-bold"
                                style={{
                                  height: `${(simulationResult.current_score / 850) * 200}px`,
                                  minHeight: "60px",
                                }}
                              >
                                {simulationResult.current_score}
                              </div>
                              <div className="mt-2 text-sm font-medium text-gray-600">
                                Current Score
                              </div>
                            </div>
                          </div>

                          {/* Arrow */}
                          <div className="flex items-center mb-8">
                            <ArrowRight className="h-8 w-8 text-gray-400" />
                          </div>

                          {/* Predicted Score Bar */}
                          <div className="text-center">
                            <div className="relative">
                              <div
                                className={`w-20 rounded-t-lg flex items-end justify-center text-white font-bold ${
                                  simulationResult.score_change < 0
                                    ? "bg-red-500"
                                    : simulationResult.score_change > 0
                                      ? "bg-teal-500"
                                      : "bg-gray-500"
                                }`}
                                style={{
                                  height: `${(simulationResult.predicted_score / 850) * 200}px`,
                                  minHeight: "60px",
                                }}
                              >
                                {simulationResult.predicted_score}
                              </div>
                              <div className="mt-2 text-sm font-medium text-gray-600">
                                Predicted Score
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Score Details */}
                        <div className="text-center space-y-2">
                          <div className="text-3xl font-bold text-primary">
                            {simulationResult.current_score} →{" "}
                            {simulationResult.predicted_score}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Current Score → Predicted Score
                          </div>
                        </div>
                      </div>

                      {/* Score Change Details */}
                      <div className="space-y-4">
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <div className="text-sm text-gray-600 mb-1">
                            Score Change
                          </div>
                          <div
                            className={`text-2xl font-bold ${getScoreChangeColor(simulationResult.score_change)}`}
                          >
                            {simulationResult.score_change > 0 ? "+" : ""}
                            {simulationResult.score_change}
                          </div>
                          <div className="text-xs text-gray-500">Points</div>
                        </div>

                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <div className="text-sm text-gray-600 mb-1">
                            Confidence Range
                          </div>
                          <div className="text-lg font-semibold text-gray-800">
                            {simulationResult.confidence_range.min} -{" "}
                            {simulationResult.confidence_range.max}
                          </div>
                          <div className="text-xs text-gray-500">
                            Score Range
                          </div>
                        </div>

                        {/* Confidence Level */}
                        <div className="mt-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-muted-foreground">
                              Confidence Level
                            </span>
                            <span className="text-sm font-semibold">
                              {simulationResult.confidence_percentage}%
                            </span>
                          </div>
                          <Progress
                            value={simulationResult.confidence_percentage}
                            className="h-2"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Loan Eligibility and Recovery Timeline */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Detailed Loan Eligibility Impact */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Loan Eligibility Impact</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Status Comparison */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center">
                            <div className="text-sm text-gray-600 mb-2">
                              Before
                            </div>
                            <Badge
                              variant={
                                simulationResult.loan_eligibility.before ===
                                "Eligible"
                                  ? "default"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {simulationResult.loan_eligibility.before}
                            </Badge>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-600 mb-2">
                              After
                            </div>
                            <Badge
                              variant={
                                simulationResult.loan_eligibility.after ===
                                "Eligible"
                                  ? "default"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {simulationResult.loan_eligibility.after}
                            </Badge>
                          </div>
                        </div>

                        {/* Detailed Comparison Table */}
                        <div className="border rounded-lg overflow-hidden">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-gray-600"></th>
                                <th className="px-3 py-2 text-center font-medium text-gray-600">
                                  Before
                                </th>
                                <th className="px-3 py-2 text-center font-medium text-gray-600">
                                  After
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              <tr>
                                <td className="px-3 py-2 font-medium text-gray-700">
                                  Status:
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <span
                                    className={`px-2 py-1 rounded text-xs ${
                                      simulationResult.loan_eligibility
                                        .before === "Eligible"
                                        ? "bg-teal-100 text-teal-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {simulationResult.loan_eligibility.before}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <span
                                    className={`px-2 py-1 rounded text-xs ${
                                      simulationResult.loan_eligibility
                                        .after === "Eligible"
                                        ? "bg-teal-100 text-teal-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {simulationResult.loan_eligibility.after}
                                  </span>
                                </td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 font-medium text-gray-700">
                                  Max Loan:
                                </td>
                                <td className="px-3 py-2 text-center font-semibold">
                                  ₹
                                  {(
                                    simulationResult.current_score * 500
                                  ).toLocaleString()}
                                </td>
                                <td className="px-3 py-2 text-center font-semibold">
                                  ₹
                                  {(
                                    simulationResult.predicted_score * 500
                                  ).toLocaleString()}
                                </td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 font-medium text-gray-700">
                                  Interest Rate:
                                </td>
                                <td className="px-3 py-2 text-center">
                                  {simulationResult.current_score >= 750
                                    ? "10%"
                                    : simulationResult.current_score >= 650
                                      ? "12%"
                                      : "15%"}
                                </td>
                                <td className="px-3 py-2 text-center">
                                  {simulationResult.predicted_score >= 750
                                    ? "10%"
                                    : simulationResult.predicted_score >= 650
                                      ? "12%"
                                      : "15%"}
                                </td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 font-medium text-gray-700">
                                  Risk Level:
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <span
                                    className={`px-2 py-1 rounded text-xs ${
                                      simulationResult.current_score >= 700
                                        ? "bg-teal-100 text-teal-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {simulationResult.current_score >= 700
                                      ? "LOW"
                                      : "MEDIUM"}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <span
                                    className={`px-2 py-1 rounded text-xs ${
                                      simulationResult.predicted_score >= 700
                                        ? "bg-teal-100 text-teal-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {simulationResult.predicted_score >= 700
                                      ? "LOW"
                                      : "MEDIUM"}
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Enhanced Recovery Timeline */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Recovery Timeline</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center mb-6">
                        {/* Circular Progress Indicator */}
                        <div className="relative inline-flex items-center justify-center">
                          <svg
                            className="w-24 h-24 transform -rotate-90"
                            viewBox="0 0 100 100"
                          >
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              className="text-gray-200"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={`${2 * Math.PI * 40}`}
                              strokeDashoffset={`${2 * Math.PI * 40 * (1 - Math.min(simulationResult.recovery_timeline / 24, 1))}`}
                              className={
                                simulationResult.recovery_timeline <= 6
                                  ? "text-teal-500"
                                  : simulationResult.recovery_timeline <= 12
                                    ? "text-yellow-500"
                                    : "text-red-500"
                              }
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                              <div
                                className={`text-2xl font-bold ${
                                  simulationResult.recovery_timeline <= 6
                                    ? "text-teal-600"
                                    : simulationResult.recovery_timeline <= 12
                                      ? "text-yellow-600"
                                      : "text-red-600"
                                }`}
                              >
                                {simulationResult.recovery_timeline}
                              </div>
                              <div className="text-xs text-gray-500">
                                months
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-600">
                          Months to Recover
                        </div>
                        <Badge
                          className={`mt-2 ${
                            simulationResult.recovery_timeline <= 6
                              ? "bg-teal-100 text-teal-800"
                              : simulationResult.recovery_timeline <= 12
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {simulationResult.recovery_timeline <= 6
                            ? "LOW RISK"
                            : simulationResult.recovery_timeline <= 12
                              ? "MEDIUM RISK"
                              : "HIGH RISK"}
                        </Badge>
                      </div>

                      {/* Recovery Conditions */}
                      <div>
                        <h4 className="font-semibold text-gray-800 mb-3">
                          Recovery Conditions
                        </h4>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-teal-500 flex-shrink-0" />
                            <span className="text-gray-700">
                              Make all future payments on time
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-teal-500 flex-shrink-0" />
                            <span className="text-gray-700">
                              Avoid any additional missed payments
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-teal-500 flex-shrink-0" />
                            <span className="text-gray-700">
                              Consider setting up auto-pay to prevent future
                              misses
                            </span>
                          </div>
                          {simulationResult.recovery_timeline > 12 && (
                            <div className="flex items-center space-x-2 text-sm">
                              <AlertTriangle className="h-4 w-4 text-yellow-500 flex-shrink-0" />
                              <span className="text-gray-700">
                                Consider credit counseling for faster recovery
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Three-Column Analysis Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Recommended Action Plan */}
                  <Card className="bg-teal-50 border-teal-200">
                    <CardHeader className="bg-teal-500 text-white rounded-t-lg">
                      <CardTitle className="text-center text-sm font-bold">
                        RECOMMENDED ACTION PLAN
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start space-x-2">
                          <span className="text-green-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Reconsider this decision</strong> -
                            significantly impacts credit score
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Explore alternatives</strong> with less than{" "}
                            {Math.abs(simulationResult.score_change)} point
                            impact
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>
                              Plan for {simulationResult.recovery_timeline}
                              -month recovery period
                            </strong>{" "}
                            if proceeding
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Focus on recovery actions</strong> to
                            minimize long-term damage
                          </span>
                        </div>
                        {simulationResult.score_change < -20 && (
                          <div className="flex items-start space-x-2">
                            <span className="text-red-600 font-bold text-sm">
                              •
                            </span>
                            <span className="text-sm text-gray-700">
                              <strong>Avoid major loan applications</strong>{" "}
                              during recovery period
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Key Metrics */}
                  <Card className="bg-teal-50 border-teal-200">
                    <CardHeader className="bg-teal-500 text-white rounded-t-lg">
                      <CardTitle className="text-center text-sm font-bold">
                        KEY METRICS
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Current Score:</strong>{" "}
                            {simulationResult.current_score}
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Predicted Score:</strong>{" "}
                            {simulationResult.predicted_score}
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Expected Change:</strong>{" "}
                            {simulationResult.score_change > 0 ? "+" : ""}
                            {simulationResult.score_change} points
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Risk Level:</strong>{" "}
                            {simulationResult.risk_level.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Confidence Range:</strong> ±
                            {Math.round(
                              (simulationResult.confidence_range.max -
                                simulationResult.confidence_range.min) /
                                2,
                            )}{" "}
                            points
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Credit Score Factors */}
                  <Card className="bg-teal-50 border-teal-200">
                    <CardHeader className="bg-teal-500 text-white rounded-t-lg">
                      <CardTitle className="text-center text-sm font-bold">
                        CREDIT SCORE FACTORS
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Payment History (35%)</strong> -{" "}
                            {simulationResult.score_change < 0
                              ? "Severely impacted by missed EMIs"
                              : "Remains stable over time"}
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Credit Utilization (30%)</strong> -{" "}
                            {selectedAction === "credit_utilization"
                              ? "May increase if EMIs missed"
                              : "Unaffected by payment patterns"}
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Credit History Length (15%)</strong> -
                            Remains stable over time
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>Credit Mix (10%)</strong> - Unaffected by
                            payment patterns
                          </span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <span className="text-teal-600 font-bold text-sm">
                            •
                          </span>
                          <span className="text-sm text-gray-700">
                            <strong>New Credit (10%)</strong> -{" "}
                            {selectedAction === "new_loan"
                              ? "Avoid new applications during recovery"
                              : "Avoid new applications"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* AI Explanation */}
                <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-teal-700">
                      <Lightbulb className="h-5 w-5" />
                      <span>AI Explanation</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div
                      className="community-markdown ai-explanation text-teal-700"
                      dangerouslySetInnerHTML={{
                        __html: renderMarkdown(simulationResult.explanation),
                      }}
                    />
                  </CardContent>
                </Card>

                {/* Enhanced Simulation Assumptions */}
                <Card className="bg-amber-50 border-amber-200">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-amber-700">
                      <AlertTriangle className="h-5 w-5" />
                      <span>Simulation Assumptions</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-amber-100 border-l-4 border-amber-400 p-4 mb-4">
                      <div className="flex items-start space-x-2">
                        <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-amber-800 font-medium">
                          This is a predictive simulation based on typical
                          credit behavior patterns.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-amber-700">
                      <div className="flex items-start space-x-2">
                        <span className="text-amber-500 mt-1 flex-shrink-0">
                          •
                        </span>
                        <span>
                          Simulation based on industry-standard credit scoring
                          models
                        </span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-amber-500 mt-1 flex-shrink-0">
                          •
                        </span>
                        <span>
                          Uses historical data patterns and statistical analysis
                        </span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-amber-500 mt-1 flex-shrink-0">
                          •
                        </span>
                        <span>
                          Individual results may vary based on complete credit
                          history
                        </span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-amber-500 mt-1 flex-shrink-0">
                          •
                        </span>
                        <span>
                          Consider multiple scenarios before making financial
                          decisions
                        </span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span className="text-amber-500 mt-1 flex-shrink-0">
                          •
                        </span>
                        <span>
                          Actual credit score changes depend on various factors
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-amber-100 rounded-lg">
                      <p className="text-xs text-amber-800 font-medium">
                        Disclaimer: This simulation provides estimates based on
                        general credit scoring models. Actual results may vary
                        based on your complete credit history and other factors
                        not considered in this simulation.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Empty State */}
            {!simulationResult && !loading && (
              <Card className="border-dashed border-2 border-muted">
                <CardContent className="py-12 text-center">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Ready to Simulate
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Select a financial decision and configure parameters to see
                    its impact on your credit score.
                  </p>
                  <Button variant="outline" disabled>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Choose an action to begin
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
