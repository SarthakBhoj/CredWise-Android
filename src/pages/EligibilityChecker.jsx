import React, { useState, useEffect, useCallback } from "react";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Brain,
  TrendingUp,
  DollarSign,
  User,
  Lightbulb,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Wallet
} from "lucide-react";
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
import { Progress } from "../components/ui/progress";
import {
  formatCurrency,
  getEligibilityColor,
  safeToFixed,
  safeDivision,
} from "../lib/utils";
import useStore from "../store/useStore";
import { useAuth } from "../contexts/AuthContext";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";
import { motion, AnimatePresence } from "framer-motion";

const HolographicEligibilityCard = ({ status, maxAmount, tenure }) => {
  const getTheme = (s) => {
    switch (s?.toLowerCase()) {
      case "eligible":
        return {
          gradient: "from-teal-500/20 via-teal-400/10 to-teal-600/20",
          border: "border-teal-400/30",
          icon: <ShieldCheck className="w-12 h-12 text-teal-400" />,
          shadow: "shadow-[0_0_40px_-10px_rgba(45,212,191,0.3)]",
          titleColor: "text-teal-50",
          subColor: "text-teal-200/80"
        };
      case "partially eligible":
        return {
          gradient: "from-orange-500/20 via-orange-400/10 to-orange-600/20",
          border: "border-orange-400/30",
          icon: <AlertTriangle className="w-12 h-12 text-orange-400" />,
          shadow: "shadow-[0_0_40px_-10px_rgba(251,146,60,0.3)]",
          titleColor: "text-orange-50",
          subColor: "text-orange-200/80"
        };
      case "not eligible":
        return {
          gradient: "from-red-500/20 via-red-400/10 to-red-600/20",
          border: "border-red-400/30",
          icon: <ShieldAlert className="w-12 h-12 text-red-400" />,
          shadow: "shadow-[0_0_40px_-10px_rgba(248,113,113,0.3)]",
          titleColor: "text-red-50",
          subColor: "text-red-200/80"
        };
      default:
        return {
          gradient: "from-stone-500/20 via-stone-400/10 to-stone-600/20",
          border: "border-stone-400/30",
          icon: <Brain className="w-12 h-12 text-stone-400" />,
          shadow: "shadow-none",
          titleColor: "text-stone-50",
          subColor: "text-stone-300"
        };
    }
  };

  const theme = getTheme(status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative w-full overflow-hidden rounded-3xl border ${theme.border} bg-stone-900/40 backdrop-blur-xl ${theme.shadow} transition-colors duration-500`}
    >
      {/* Dynamic Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient}`} />
      
      {/* Holographic Shimmer Effect */}
      <motion.div
        animate={{
          x: ["-100%", "200%"],
        }}
        transition={{
          repeat: Infinity,
          duration: 3,
          ease: "linear",
          repeatDelay: 1,
        }}
        className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent z-0"
      />

      <div className="relative z-10 p-8 flex flex-col items-center text-center">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0.8, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="mb-6 p-4 rounded-full bg-white/5 border border-white/10 shadow-inner backdrop-blur-sm"
        >
          {theme.icon}
        </motion.div>

        {/* Status Text */}
        <h3 className={`text-4xl font-bold font-heading tracking-tight mb-2 ${theme.titleColor}`}>
          {status?.replace(/_/g, " ").toUpperCase()}
        </h3>
        <p className={`text-sm font-medium tracking-wide uppercase ${theme.subColor}`}>
          Eligibility Status
        </p>

        {/* Conditional Details for Eligible Users */}
        <AnimatePresence>
          {status?.toLowerCase() === 'eligible' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-8 w-full grid grid-cols-2 gap-4"
            >
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="flex items-center justify-center space-x-2 text-teal-200 mb-1">
                  <Wallet className="w-4 h-4" />
                  <span className="text-xs font-medium uppercase">Approved Amount</span>
                </div>
                <p className="text-xl font-bold text-white">
                  {formatCurrency(maxAmount)}
                </p>
              </div>
              
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="flex items-center justify-center space-x-2 text-teal-200 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-medium uppercase">Tenure</span>
                </div>
                <p className="text-xl font-bold text-white">
                  {tenure} Months
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const loanTypes = [
  { value: "personal", label: "Personal Loan", maxAmount: 1000000 },
  { value: "education", label: "Education Loan", maxAmount: 2000000 },
  { value: "home", label: "Home Loan", maxAmount: 10000000 },
];

export default function EligibilityChecker() {
  const { user } = useAuth();
  const { userProfile, setUserProfile } = useStore();

  // Load user profile when user changes
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!user) return;

      debug.log(
        "EligibilityChecker: User changed, loading fresh profile data for user:",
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
            "EligibilityChecker: Loaded profile from backend:",
            profile.name,
          );

          // Update form data with fresh profile data
          setFormData((prev) => ({
            ...prev,
            monthly_income: profile.monthly_income || 75000,
            monthly_expenses: profile.monthly_expenses || 35000,
            existing_emis: profile.existing_emis || 5000,
          }));
        } else if (isMounted) {
          debug.log(
            "EligibilityChecker: No profile found for user:",
            user.email,
          );
        }
      } catch (error) {
        debug.error("EligibilityChecker: Error loading profile:", error);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);
  const [formData, setFormData] = useState({
    loan_type: "personal",
    loan_amount: 500000,
    tenure_months: 36,
    monthly_income: userProfile?.monthly_income || 75000,
    monthly_expenses: userProfile?.monthly_expenses || 35000,
    existing_emis: userProfile?.existing_emis || 5000,
    credit_score: 650,
  });

  const [eligibilityResult, setEligibilityResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Debounced eligibility check
  const debouncedCheck = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.checkEligibility(formData);
      setEligibilityResult(response.data);
    } catch (error) {
      debug.error("Error checking eligibility:", error);
    } finally {
      setLoading(false);
    }
  }, [formData]);

  useEffect(() => {
    if (formData.loan_amount && formData.monthly_income) {
      const timer = setTimeout(() => {
        debouncedCheck();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [formData, debouncedCheck]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "eligible":
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case "partially eligible":
        return <AlertTriangle className="h-6 w-6 text-yellow-600" />;
      case "not eligible":
        return <XCircle className="h-6 w-6 text-red-600" />;
      default:
        return <AlertTriangle className="h-6 w-6 text-gray-600" />;
    }
  };

  const calculateRatios = () => {
    const emiRatio =
      safeDivision(formData.existing_emis, formData.monthly_income) * 100;
    const expenseRatio =
      safeDivision(formData.monthly_expenses, formData.monthly_income) * 100;
    const totalCommitment =
      safeDivision(
        formData.existing_emis + formData.loan_amount * 0.02,
        formData.monthly_income,
      ) * 100;

    return { emiRatio, expenseRatio, totalCommitment };
  };

  const ratios = calculateRatios();

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-heading font-bold text-stone-900 flex items-center justify-center space-x-2">
            <Brain className="h-8 w-8 text-primary" />
            <span>Explainable Loan Eligibility Checker</span>
          </h1>
          <p className="mt-2 text-stone-600 max-w-2xl mx-auto">
            Get instant loan eligibility assessment with clear explanations and
            personalized recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-primary" />
                  <span>Loan Details</span>
                </CardTitle>
                <CardDescription>
                  Enter your loan requirements and financial information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Loan Type */}
                <div className="space-y-2">
                  <Label>Loan Type</Label>
                  <select
                    value={formData.loan_type}
                    onChange={(e) =>
                      handleInputChange("loan_type", e.target.value)
                    }
                    className="flex h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 focus-visible:border-teal-500"
                  >
                    {loanTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Loan Amount */}
                <div className="space-y-2">
                  <Label>Loan Amount (₹)</Label>
                  <Input
                    type="number"
                    value={formData.loan_amount}
                    onChange={(e) =>
                      handleInputChange(
                        "loan_amount",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    min="100000"
                    max={
                      loanTypes.find((t) => t.value === formData.loan_type)
                        ?.maxAmount || 1000000
                    }
                    step="50000"
                  />
                </div>

                {/* Tenure */}
                <div className="space-y-2">
                  <Label>Tenure (Months)</Label>
                  <Input
                    type="number"
                    value={formData.tenure_months}
                    onChange={(e) =>
                      handleInputChange(
                        "tenure_months",
                        parseInt(e.target.value) || 12,
                      )
                    }
                    min="12"
                    max={
                      formData.loan_type === "home"
                        ? 360
                        : formData.loan_type === "education"
                          ? 180
                          : 60
                    }
                    step="6"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <span>Financial Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Monthly Income */}
                <div className="space-y-2">
                  <Label>Monthly Income (₹)</Label>
                  <Input
                    type="number"
                    value={formData.monthly_income}
                    onChange={(e) =>
                      handleInputChange(
                        "monthly_income",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    min="10000"
                    step="5000"
                  />
                </div>

                {/* Monthly Expenses */}
                <div className="space-y-2">
                  <Label>Monthly Expenses (₹)</Label>
                  <Input
                    type="number"
                    value={formData.monthly_expenses}
                    onChange={(e) =>
                      handleInputChange(
                        "monthly_expenses",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    min="0"
                    step="1000"
                  />
                </div>

                {/* Existing EMIs */}
                <div className="space-y-2">
                  <Label>Existing EMIs (₹)</Label>
                  <Input
                    type="number"
                    value={formData.existing_emis}
                    onChange={(e) =>
                      handleInputChange(
                        "existing_emis",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    min="0"
                    step="1000"
                  />
                </div>

                {/* Credit Score */}
                <div className="space-y-2">
                  <Label>Credit Score</Label>
                  <Input
                    type="number"
                    value={formData.credit_score}
                    onChange={(e) =>
                      handleInputChange(
                        "credit_score",
                        parseInt(e.target.value) || 600,
                      )
                    }
                    min="300"
                    max="850"
                    step="10"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Eligibility Result */}
            <Card
              className={`${eligibilityResult ? getEligibilityColor(eligibilityResult.status) : "bg-stone-50"} border-2 overflow-hidden`}
            >
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {eligibilityResult && getStatusIcon(eligibilityResult.status)}
                  <span>Eligibility Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-12">
                     <div className="relative mx-auto h-16 w-16">
                        <div className="absolute inset-0 rounded-full border-4 border-teal-100 opacity-25"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
                     </div>
                    <p className="mt-4 text-stone-600 font-medium">
                      Analyzing financial profile...
                    </p>
                  </div>
                ) : eligibilityResult ? (
                  <div className="space-y-8 pb-4">
                    <div className="flex justify-center w-full">
                       {/* Holographic Card Implementation */}
                       <div className="w-full max-w-md">
                          <HolographicEligibilityCard 
                            status={eligibilityResult.status}
                            maxAmount={eligibilityResult.max_eligible_amount} 
                            tenure={eligibilityResult.recommended_tenure}
                          />
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-stone-500">
                    <div className="bg-stone-100 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                        <Brain className="h-12 w-12 text-stone-400" />
                    </div>
                    <p className="text-lg font-medium">Enter your details to check eligibility</p>
                    <p className="text-sm">We'll provide a detailed breakdown</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Explainable AI Reasons */}
            {eligibilityResult && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Positive Factors */}
                {eligibilityResult.reasons &&
                  eligibilityResult.reasons.length > 0 && (
                    <Card className={(!eligibilityResult.risk_factors || eligibilityResult.risk_factors.length === 0) ? "md:col-span-2" : ""}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2 text-green-700">
                          <CheckCircle className="h-5 w-5" />
                          <span>Positive Factors</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {eligibilityResult.reasons.map((reason, index) => (
                            <li
                              key={index}
                              className="flex items-start space-x-2"
                            >
                              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-green-700">
                                {reason}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}

                {/* Risk Factors */}
                {eligibilityResult.risk_factors &&
                  eligibilityResult.risk_factors.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2 text-red-700">
                          <AlertTriangle className="h-5 w-5" />
                          <span>Risk Factors</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {eligibilityResult.risk_factors.map(
                            (factor, index) => (
                              <li
                                key={index}
                                className="flex items-start space-x-2"
                              >
                                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-red-700">
                                  {factor}
                                </span>
                              </li>
                            ),
                          )}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
              </div>
            )}

            {/* Financial Ratios */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Financial Health Indicators</span>
                </CardTitle>
                <CardDescription>
                  Key ratios that affect your loan eligibility
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">EMI Ratio</span>
                      <span
                        className={`text-sm font-bold ${ratios.emiRatio > 40 ? "text-red-600" : "text-green-600"}`}
                      >
                        {safeToFixed(ratios.emiRatio, 1)}%
                      </span>
                    </div>
                    <Progress
                      value={Math.min(ratios.emiRatio, 100)}
                      className="h-2"
                    />
                    <p className="text-xs text-stone-500">
                      Recommended: Below 40%
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Expense Ratio</span>
                      <span
                        className={`text-sm font-bold ${ratios.expenseRatio > 60 ? "text-red-600" : "text-green-600"}`}
                      >
                        {safeToFixed(ratios.expenseRatio, 1)}%
                      </span>
                    </div>
                    <Progress
                      value={Math.min(ratios.expenseRatio, 100)}
                      className="h-2"
                    />
                    <p className="text-xs text-stone-500">
                      Recommended: Below 60%
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">
                        Total Commitment
                      </span>
                      <span
                        className={`text-sm font-bold ${ratios.totalCommitment > 50 ? "text-red-600" : "text-green-600"}`}
                      >
                        {safeToFixed(ratios.totalCommitment, 1)}%
                      </span>
                    </div>
                    <Progress
                      value={Math.min(ratios.totalCommitment, 100)}
                      className="h-2"
                    />
                    <p className="text-xs text-stone-500">
                      Recommended: Below 50%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>


            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
                <CardDescription>
                  Explore more tools to optimize your loan application
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3">
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-start space-y-1 w-full"
                  >
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 flex-shrink-0" />
                      <span className="font-medium">What-If Simulator</span>
                    </div>
                    <p className="text-xs text-stone-600 text-left whitespace-normal break-words w-full">
                      Explore how changes in income or expenses affect
                      eligibility
                    </p>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-start space-y-1 w-full"
                  >
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 flex-shrink-0" />
                      <span className="font-medium">EMI Calculator</span>
                    </div>
                    <p className="text-xs text-stone-600 text-left whitespace-normal break-words w-full">
                      Calculate exact EMI for your eligible loan amount
                    </p>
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
