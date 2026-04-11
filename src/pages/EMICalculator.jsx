import React, { useState, useEffect, useCallback } from "react";
import {
  Calculator,
  PieChart,
  BarChart3,
  Info,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Slider } from "../components/ui/slider";
import {
  formatCurrency,
  formatNumber,
  safeToFixed,
  safeDivision,
  safeCalculation,
} from "../lib/utils";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const loanTypes = [
  {
    type: "personal",
    name: "Personal Loan",
    description: "Unsecured loan for personal needs",
    interestRange: "10.5% - 24%",
    maxTenure: 60,
    color: "#0F766E",
  },
  {
    type: "education",
    name: "Education Loan",
    description: "For higher education expenses",
    interestRange: "8.5% - 15%",
    maxTenure: 180,
    color: "#EA580C",
  },
  {
    type: "home",
    name: "Home Loan",
    description: "For purchasing or constructing home",
    interestRange: "8% - 12%",
    maxTenure: 360,
    color: "#7C3AED",
  },
];

const defaultRates = {
  personal: 12.5,
  education: 10.5,
  home: 9.5,
};

export default function EMICalculator() {
  const [selectedLoanType, setSelectedLoanType] = useState("personal");
  const [loanAmount, setLoanAmount] = useState([500000]);
  const [interestRate, setInterestRate] = useState([defaultRates.personal]);
  const [tenure, setTenure] = useState([36]);
  const [emiResult, setEmiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiLoanRecommendations, setAiLoanRecommendations] = useState(null);
  const [marketIntelligence, setMarketIntelligence] = useState(null);

  // Debounced calculation function
  const debouncedCalculate = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.calculateEMI({
        loan_type: selectedLoanType,
        principal: loanAmount[0],
        interest_rate: interestRate[0],
        tenure_months: tenure[0],
      });
      setEmiResult(response.data);

      // Get AI-powered loan product recommendations
      try {
        const aiRecommendations =
          await apiEndpoints.aiLoanProductRecommendations({
            user_profile: {
              monthly_income: 75000, // Default or get from user profile
              credit_score: 720,
              employment_type: "salaried",
            },
            loan_purpose: selectedLoanType,
          });

        setAiLoanRecommendations(aiRecommendations.data);
      } catch (error) {
        debug.warn("AI recommendations unavailable:", error);
      }

      // Get market intelligence for current loan type
      try {
        const marketData = await apiEndpoints.aiMarketIntelligence();
        setMarketIntelligence(marketData.data);
      } catch (error) {
        debug.warn("Market intelligence unavailable:", error);
      }
    } catch (error) {
      debug.error("Error calculating EMI:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedLoanType, loanAmount, interestRate, tenure]);

  useEffect(() => {
    const timer = setTimeout(() => {
      debouncedCalculate();
    }, 300);
    return () => clearTimeout(timer);
  }, [debouncedCalculate]);

  useEffect(() => {
    // Update interest rate when loan type changes
    setInterestRate([defaultRates[selectedLoanType]]);
  }, [selectedLoanType]);

  const handleLoanTypeChange = (type) => {
    setSelectedLoanType(type);
    const maxTenureForType =
      loanTypes.find((l) => l.type === type)?.maxTenure || 60;
    if (tenure[0] > maxTenureForType) {
      setTenure([maxTenureForType]);
    }
  };

  const currentLoanType = loanTypes.find((l) => l.type === selectedLoanType);
  const maxTenure = currentLoanType?.maxTenure || 60;

  // Prepare chart data
  const pieData = emiResult
    ? [
        { name: "Principal", value: emiResult.principal, color: "#0F766E" },
        { name: "Interest", value: emiResult.total_interest, color: "#EA580C" },
      ]
    : [];

  const yearlyBreakdown = emiResult
    ? Array.from({ length: Math.ceil(tenure[0] / 12) }, (_, year) => {
        const yearNumber = year + 1;
        const monthsInYear = Math.min(12, tenure[0] - year * 12);
        const yearlyEMI = emiResult.monthly_emi * monthsInYear;
        const yearlyInterest =
          (emiResult.total_interest / tenure[0]) * monthsInYear;
        const yearlyPrincipal = yearlyEMI - yearlyInterest;

        return {
          year: `Year ${yearNumber}`,
          principal: yearlyPrincipal,
          interest: yearlyInterest,
          total: yearlyEMI,
        };
      })
    : [];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-heading font-bold text-stone-900 flex items-center justify-center space-x-2">
            <Calculator className="h-8 w-8 text-primary" />
            <span>Smart EMI Calculator</span>
          </h1>
          <p className="mt-2 text-stone-600 max-w-2xl mx-auto">
            Calculate your loan EMI with interactive sliders and get detailed
            breakdowns for personal, education, and home loans.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calculator Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Loan Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Loan Type</CardTitle>
                <CardDescription>
                  Choose the type of loan you want to calculate
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {loanTypes.map((loan) => (
                  <div
                    key={loan.type}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedLoanType === loan.type
                        ? "border-primary bg-primary/5"
                        : "border-stone-200 hover:border-stone-300"
                    }`}
                    onClick={() => handleLoanTypeChange(loan.type)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-stone-900">
                        {loan.name}
                      </h3>
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: loan.color }}
                      />
                    </div>
                    <p className="text-sm text-stone-600 mb-1">
                      {loan.description}
                    </p>
                    <p className="text-xs text-stone-500">
                      Interest: {loan.interestRange}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Loan Parameters */}
            <Card>
              <CardHeader>
                <CardTitle>Loan Parameters</CardTitle>
                <CardDescription>
                  Adjust the sliders to see real-time EMI changes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Loan Amount */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Loan Amount</Label>
                    <span className="text-lg font-semibold text-primary">
                      {formatCurrency(loanAmount[0])}
                    </span>
                  </div>
                  <Slider
                    value={loanAmount}
                    onValueChange={setLoanAmount}
                    max={
                      selectedLoanType === "home"
                        ? 10000000
                        : selectedLoanType === "education"
                          ? 2000000
                          : 1000000
                    }
                    min={100000}
                    step={50000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>₹1L</span>
                    <span>
                      {selectedLoanType === "home"
                        ? "₹1Cr"
                        : selectedLoanType === "education"
                          ? "₹20L"
                          : "₹10L"}
                    </span>
                  </div>
                </div>

                {/* Interest Rate */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Interest Rate (Annual)</Label>
                    <span className="text-lg font-semibold text-primary">
                      {safeToFixed(interestRate[0], 1)}%
                    </span>
                  </div>
                  <Slider
                    value={interestRate}
                    onValueChange={setInterestRate}
                    max={
                      selectedLoanType === "personal"
                        ? 24
                        : selectedLoanType === "education"
                          ? 15
                          : 12
                    }
                    min={
                      selectedLoanType === "personal"
                        ? 10.5
                        : selectedLoanType === "education"
                          ? 8.5
                          : 8
                    }
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>
                      {selectedLoanType === "personal"
                        ? "10.5%"
                        : selectedLoanType === "education"
                          ? "8.5%"
                          : "8%"}
                    </span>
                    <span>
                      {selectedLoanType === "personal"
                        ? "24%"
                        : selectedLoanType === "education"
                          ? "15%"
                          : "12%"}
                    </span>
                  </div>
                </div>

                {/* Tenure */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Tenure</Label>
                    <span className="text-lg font-semibold text-primary">
                      {tenure[0]} months (
                      {Math.round((tenure[0] / 12) * 10) / 10} years)
                    </span>
                  </div>
                  <Slider
                    value={tenure}
                    onValueChange={setTenure}
                    max={maxTenure}
                    min={12}
                    step={6}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>1 year</span>
                    <span>{Math.round(maxTenure / 12)} years</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* EMI Result Card */}
            <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>EMI Calculation Result</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-stone-600">Calculating...</p>
                  </div>
                ) : emiResult ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-sm text-stone-600 mb-1">Monthly EMI</p>
                      <p className="text-3xl font-bold text-primary">
                        {formatCurrency(emiResult.monthly_emi)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-stone-600 mb-1">
                        Total Interest
                      </p>
                      <p className="text-2xl font-semibold text-secondary">
                        {formatCurrency(emiResult.total_interest)}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-stone-600 mb-1">
                        Total Payment
                      </p>
                      <p className="text-2xl font-semibold text-stone-900">
                        {formatCurrency(emiResult.total_payment)}
                      </p>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* Charts */}
            {emiResult && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <PieChart className="h-5 w-5 text-primary" />
                      <span>Principal vs Interest</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <RechartsPieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      <span>Yearly Breakdown</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={yearlyBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis
                          tickFormatter={(value) =>
                            `₹${safeToFixed(value / 100000, 0)}L`
                          }
                        />
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                        <Legend />
                        <Bar
                          dataKey="principal"
                          stackId="a"
                          fill="#0F766E"
                          name="Principal"
                        />
                        <Bar
                          dataKey="interest"
                          stackId="a"
                          fill="#EA580C"
                          name="Interest"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Key Insights */}
            {emiResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Info className="h-5 w-5 text-primary" />
                    <span>Key Insights & Tips</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-900 mb-2">
                          Interest Percentage
                        </h4>
                        <p className="text-sm text-green-700">
                          Interest makes up{" "}
                          {safeToFixed(
                            safeDivision(
                              emiResult.total_interest,
                              emiResult.total_payment,
                            ) * 100,
                            1,
                          )}
                          % of your total payment.
                        </p>
                      </div>

                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-medium text-blue-900 mb-2">
                          EMI to Income Ratio
                        </h4>
                        <p className="text-sm text-blue-700">
                          Keep your EMI below 40% of monthly income for healthy
                          finances.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <h4 className="font-medium text-purple-900 mb-2">
                          Prepayment Impact
                        </h4>
                        <p className="text-sm text-purple-700">
                          Prepaying ₹
                          {formatNumber(
                            Math.round(emiResult.monthly_emi * 0.2),
                          )}{" "}
                          monthly can save significant interest.
                        </p>
                      </div>

                      <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <h4 className="font-medium text-orange-900 mb-2">
                          Tenure Impact
                        </h4>
                        <p className="text-sm text-orange-700">
                          Reducing tenure by 1 year can save ₹
                          {formatNumber(
                            Math.round(emiResult.total_interest * 0.1),
                          )}
                          in interest.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
