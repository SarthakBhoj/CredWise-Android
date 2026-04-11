import React, { useState } from "react";
import {
  Play,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  DollarSign,
  CreditCard,
  Target,
  Loader2,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { formatCurrency, formatNumber } from "../lib/utils";
import { apiEndpoints } from "../lib/api";
import toast from "react-hot-toast";
import debug from "../lib/debug";

export default function CreditScoreSimulator({
  userProfile,
  currentScore,
  onScoreUpdate,
}) {
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleSimulateMonth = async () => {
    if (!userProfile) {
      toast.error("Please complete your profile first to run simulation");
      return;
    }

    try {
      setIsSimulating(true);
      debug.log(
        "CreditScoreSimulator: Starting simulation for user profile:",
        userProfile.name,
      );

      const response = await apiEndpoints.simulateMonthlyCredit({
        user_id: userProfile.user_id,
      });

      if (response.data) {
        setSimulationResult(response.data);
        setShowDetails(true);

        // Update parent component with new score
        if (onScoreUpdate) {
          onScoreUpdate(response.data.new_score);
        }

        // Show success toast with score change
        const change = response.data.net_change;
        if (change > 0) {
          toast.success(`Credit score increased by ${change} points! 🎉`);
        } else if (change < 0) {
          toast.error(`Credit score decreased by ${Math.abs(change)} points`);
        } else {
          toast.success("Credit score remained stable this month");
        }

        debug.log("CreditScoreSimulator: Simulation completed:", response.data);
      }
    } catch (error) {
      debug.error("CreditScoreSimulator: Simulation failed:", error);
      toast.error("Failed to simulate credit score. Please try again.");
    } finally {
      setIsSimulating(false);
    }
  };

  const getScoreChangeIcon = (change) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Target className="h-4 w-4 text-blue-600" />;
  };

  const getScoreChangeColor = (change) => {
    if (change > 0) return "text-green-600";
    if (change < 0) return "text-red-600";
    return "text-blue-600";
  };

  const getImpactColor = (impact) => {
    const numImpact = parseInt(impact.replace(/[+\-]/g, ""));
    if (impact.startsWith("+")) return "text-green-600 bg-green-50";
    if (impact.startsWith("-")) return "text-red-600 bg-red-50";
    return "text-blue-600 bg-blue-50";
  };

  if (!userProfile) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Profile Required
        </h3>
        <p className="text-gray-600 mb-4">
          Complete your financial profile to use the credit score simulator
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Financial Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <DollarSign className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-blue-700">Monthly Income</p>
                <p className="text-lg font-semibold text-blue-900">
                  {formatCurrency(userProfile.monthly_income)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <CreditCard className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-sm text-orange-700">Existing EMIs</p>
                <p className="text-lg font-semibold text-orange-900">
                  {formatCurrency(userProfile.existing_emis || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Target className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-green-700">Current Score</p>
                <p className="text-lg font-semibold text-green-900">
                  {formatNumber(currentScore)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Health Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>EMI to Income Ratio</span>
            <span className="font-medium">
              {(
                ((userProfile.existing_emis || 0) /
                  userProfile.monthly_income) *
                100
              ).toFixed(1)}
              %
            </span>
          </div>
          <Progress
            value={
              ((userProfile.existing_emis || 0) / userProfile.monthly_income) *
              100
            }
            className="h-2"
          />
          <p className="text-xs text-gray-600">Recommended: Below 40%</p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Expense Ratio</span>
            <span className="font-medium">
              {(
                (userProfile.monthly_expenses / userProfile.monthly_income) *
                100
              ).toFixed(1)}
              %
            </span>
          </div>
          <Progress
            value={
              (userProfile.monthly_expenses / userProfile.monthly_income) * 100
            }
            className="h-2"
          />
          <p className="text-xs text-gray-600">Recommended: Below 60%</p>
        </div>
      </div>

      {/* Simulation Button */}
      <div className="text-center">
        <Button
          onClick={handleSimulateMonth}
          disabled={isSimulating}
          size="lg"
          className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white px-8 py-3"
        >
          {isSimulating ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Simulating Next Month...
            </>
          ) : (
            <>
              <Play className="h-5 w-5 mr-2" />
              Simulate Next Month
            </>
          )}
        </Button>
        <p className="text-sm text-gray-600 mt-2">
          See how your financial behavior affects your credit score
        </p>
      </div>

      {/* Simulation Results */}
      {simulationResult && showDetails && (
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getScoreChangeIcon(simulationResult.net_change)}
              <span>Simulation Results for {simulationResult.month}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score Change Summary */}
            <div className="text-center">
              <div className="flex items-center justify-center space-x-4 mb-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Previous Score</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatNumber(simulationResult.old_score)}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  {getScoreChangeIcon(simulationResult.net_change)}
                  <span
                    className={`text-lg font-semibold ${getScoreChangeColor(simulationResult.net_change)}`}
                  >
                    {simulationResult.net_change > 0 ? "+" : ""}
                    {simulationResult.net_change}
                  </span>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-600">New Score</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatNumber(simulationResult.new_score)}
                  </p>
                </div>
              </div>

              <div
                className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                  simulationResult.emi_status === "PAID"
                    ? "bg-green-100 text-green-800"
                    : simulationResult.emi_status === "PARTIALLY_PAID"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                }`}
              >
                EMI Status: {simulationResult.emi_status.replace("_", " ")}
              </div>
            </div>

            {/* Detailed Explanations */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">What Changed:</h4>
              {simulationResult.explanations.map((explanation, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 rounded-lg border"
                >
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${getImpactColor(explanation.impact)}`}
                  >
                    {explanation.impact}
                  </div>
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">
                      {explanation.factor}
                    </h5>
                    <p className="text-sm text-gray-600">
                      {explanation.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Snapshot */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">
                Financial Snapshot:
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Disposable Income</p>
                  <p className="font-medium">
                    {formatCurrency(
                      simulationResult.financial_snapshot.disposable_income,
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">EMI Ratio</p>
                  <p className="font-medium">
                    {simulationResult.financial_snapshot.emi_ratio.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Credit Utilization</p>
                  <p className="font-medium">
                    {simulationResult.financial_snapshot.credit_utilization_ratio.toFixed(
                      1,
                    )}
                    %
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Total EMIs</p>
                  <p className="font-medium">
                    {formatCurrency(
                      simulationResult.financial_snapshot.total_existing_emi,
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="text-center">
              <Button
                onClick={() => setShowDetails(false)}
                variant="outline"
                size="sm"
              >
                Close Details
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Simulation Logic Explanation */}
      <Card className="bg-gray-50">
        <CardHeader>
          <CardTitle className="text-lg">How the Simulation Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-700">
          <div className="flex items-start space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <p>
              <strong>EMI Payment Status:</strong> Based on your disposable
              income and EMI ratio
            </p>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <p>
              <strong>Credit Utilization:</strong> Lower utilization (&lt;30%)
              improves score
            </p>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <p>
              <strong>Score Changes:</strong> +10 for on-time payments, -5 for
              partial, -25 for missed
            </p>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <p>
              <strong>Transparent Logic:</strong> All changes are rule-based and
              explainable
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
