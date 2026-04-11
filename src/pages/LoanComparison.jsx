import React, { useState, useEffect, useCallback } from "react";
import {
  GitCompare,
  Plus,
  X,
  Calculator,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle,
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
import {
  formatCurrency,
  formatPercentage,
  calculateEMI,
  safeToFixed,
  safeDivision,
  safeCalculation,
} from "../lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const loanTypes = [
  { value: "personal", label: "Personal Loan", color: "#0F766E" },
  { value: "education", label: "Education Loan", color: "#EA580C" },
  { value: "home", label: "Home Loan", color: "#7C3AED" },
  { value: "car", label: "Car Loan", color: "#059669" },
  { value: "business", label: "Business Loan", color: "#DC2626" },
];

const defaultLoanOptions = [
  {
    id: 1,
    name: "Personal Loan - Bank A",
    type: "personal",
    principal: 500000,
    interestRate: 12.5,
    tenure: 36,
    processingFee: 2500,
    features: ["Quick approval", "No collateral", "Flexible tenure"],
  },
  {
    id: 2,
    name: "Personal Loan - Bank B",
    type: "personal",
    principal: 500000,
    interestRate: 14.0,
    tenure: 36,
    processingFee: 5000,
    features: ["Online application", "Same day approval", "Prepayment allowed"],
  },
];

export default function LoanComparison() {
  const [loanOptions, setLoanOptions] = useState(defaultLoanOptions);
  const [newLoan, setNewLoan] = useState({
    name: "",
    type: "personal",
    principal: 500000,
    interestRate: 12.0,
    tenure: 36,
    processingFee: 2500,
    features: [],
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [comparisonData, setComparisonData] = useState([]);

  const calculateComparisons = useCallback(() => {
    const comparisons = loanOptions.map((loan) => {
      const monthlyEMI = calculateEMI(
        loan.principal,
        loan.interestRate,
        loan.tenure,
      );
      const totalPayment = monthlyEMI * loan.tenure;
      const totalInterest = totalPayment - loan.principal;
      const totalCost = totalPayment + loan.processingFee;

      return {
        ...loan,
        monthlyEMI,
        totalPayment,
        totalInterest,
        totalCost,
        interestPercentage: (totalInterest / totalPayment) * 100,
      };
    });

    setComparisonData(comparisons);
  }, [loanOptions]);

  useEffect(() => {
    calculateComparisons();
  }, [calculateComparisons]);

  const addLoanOption = () => {
    if (!newLoan.name.trim()) return;

    const loan = {
      ...newLoan,
      id: Date.now(),
      features: newLoan.features.filter((f) => f.trim() !== ""),
    };

    setLoanOptions([...loanOptions, loan]);
    setNewLoan({
      name: "",
      type: "personal",
      principal: 500000,
      interestRate: 12.0,
      tenure: 36,
      processingFee: 2500,
      features: [],
    });
    setShowAddForm(false);
  };

  const removeLoanOption = (id) => {
    setLoanOptions(loanOptions.filter((loan) => loan.id !== id));
  };

  const getBestOption = (metric) => {
    if (comparisonData.length === 0) return null;

    switch (metric) {
      case "emi":
        return comparisonData.reduce((best, current) =>
          current.monthlyEMI < best.monthlyEMI ? current : best,
        );
      case "interest":
        return comparisonData.reduce((best, current) =>
          current.totalInterest < best.totalInterest ? current : best,
        );
      case "total":
        return comparisonData.reduce((best, current) =>
          current.totalCost < best.totalCost ? current : best,
        );
      default:
        return null;
    }
  };

  const addFeature = () => {
    setNewLoan((prev) => ({ ...prev, features: [...prev.features, ""] }));
  };

  const updateFeature = (index, value) => {
    const updatedFeatures = [...newLoan.features];
    updatedFeatures[index] = value;
    setNewLoan((prev) => ({ ...prev, features: updatedFeatures }));
  };

  const removeFeature = (index) => {
    setNewLoan((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Prepare chart data
  const chartData = comparisonData.map((loan) => ({
    name: loan.name.split(" - ")[0],
    EMI: loan.monthlyEMI,
    "Total Interest": loan.totalInterest,
    "Total Cost": loan.totalCost,
  }));

  const pieData = comparisonData.map((loan, index) => ({
    name: loan.name.split(" - ")[0],
    value: loan.totalCost,
    color: loanTypes.find((t) => t.value === loan.type)?.color || "#64748B",
  }));

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-heading font-bold text-stone-900 flex items-center justify-center space-x-2">
            <GitCompare className="h-8 w-8 text-primary" />
            <span>Loan Comparison Tool</span>
          </h1>
          <p className="mt-2 text-stone-600 max-w-2xl mx-auto">
            Compare different loan options side-by-side to make informed
            financial decisions.
          </p>
        </div>

        {/* Add Loan Button */}
        <div className="mb-8 flex justify-center">
          <Button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Loan Option</span>
          </Button>
        </div>

        {/* Add Loan Form */}
        {showAddForm && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle>Add New Loan Option</CardTitle>
              <CardDescription>
                Enter the details of the loan you want to compare
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Loan Name</Label>
                  <Input
                    value={newLoan.name}
                    onChange={(e) =>
                      setNewLoan((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g., Personal Loan - Bank C"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Loan Type</Label>
                  <select
                    value={newLoan.type}
                    onChange={(e) =>
                      setNewLoan((prev) => ({ ...prev, type: e.target.value }))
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

                <div className="space-y-2">
                  <Label>Loan Amount (₹)</Label>
                  <Input
                    type="number"
                    value={newLoan.principal}
                    onChange={(e) =>
                      setNewLoan((prev) => ({
                        ...prev,
                        principal: parseFloat(e.target.value) || 0,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Interest Rate (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={newLoan.interestRate}
                    onChange={(e) =>
                      setNewLoan((prev) => ({
                        ...prev,
                        interestRate: parseFloat(e.target.value) || 0,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tenure (Months)</Label>
                  <Input
                    type="number"
                    value={newLoan.tenure}
                    onChange={(e) =>
                      setNewLoan((prev) => ({
                        ...prev,
                        tenure: parseInt(e.target.value) || 12,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Processing Fee (₹)</Label>
                  <Input
                    type="number"
                    value={newLoan.processingFee}
                    onChange={(e) =>
                      setNewLoan((prev) => ({
                        ...prev,
                        processingFee: parseFloat(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>

              {/* Features */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label>Key Features</Label>
                  <Button variant="outline" size="sm" onClick={addFeature}>
                    <Plus className="h-3 w-3 mr-1" />
                    Add Feature
                  </Button>
                </div>
                <div className="space-y-2">
                  {newLoan.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Input
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        placeholder="e.g., Quick approval"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeFeature(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-4 mt-6">
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
                <Button onClick={addLoanOption}>Add Loan</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Comparison Table */}
        {comparisonData.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="h-5 w-5 text-primary" />
                <span>Loan Comparison</span>
              </CardTitle>
              <CardDescription>
                Side-by-side comparison of all loan options
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-stone-200">
                      <th className="text-left py-3 px-4 font-semibold text-stone-900">
                        Loan Details
                      </th>
                      {comparisonData.map((loan, index) => (
                        <th
                          key={index}
                          className="text-center py-3 px-4 font-semibold text-stone-900 min-w-[200px]"
                        >
                          <div className="flex items-center justify-between">
                            <span>{loan.name}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeLoanOption(loan.id)}
                              className="ml-2"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-stone-100">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Loan Amount
                      </td>
                      {comparisonData.map((loan, index) => (
                        <td key={index} className="py-3 px-4 text-center">
                          {formatCurrency(loan.principal)}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-stone-100">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Interest Rate
                      </td>
                      {comparisonData.map((loan, index) => (
                        <td key={index} className="py-3 px-4 text-center">
                          {formatPercentage(loan.interestRate)}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-stone-100">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Tenure
                      </td>
                      {comparisonData.map((loan, index) => (
                        <td key={index} className="py-3 px-4 text-center">
                          {loan.tenure} months
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-stone-100 bg-blue-50">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Monthly EMI
                      </td>
                      {comparisonData.map((loan, index) => {
                        const bestEMI = getBestOption("emi");
                        const isBest = bestEMI && loan.id === bestEMI.id;
                        return (
                          <td
                            key={index}
                            className={`py-3 px-4 text-center font-semibold ${isBest ? "text-green-600" : ""}`}
                          >
                            {formatCurrency(loan.monthlyEMI)}
                            {isBest && (
                              <Award className="h-4 w-4 inline ml-1 text-green-600" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    <tr className="border-b border-stone-100">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Processing Fee
                      </td>
                      {comparisonData.map((loan, index) => (
                        <td key={index} className="py-3 px-4 text-center">
                          {formatCurrency(loan.processingFee)}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-stone-100 bg-yellow-50">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Total Interest
                      </td>
                      {comparisonData.map((loan, index) => {
                        const bestInterest = getBestOption("interest");
                        const isBest =
                          bestInterest && loan.id === bestInterest.id;
                        return (
                          <td
                            key={index}
                            className={`py-3 px-4 text-center font-semibold ${isBest ? "text-green-600" : ""}`}
                          >
                            {formatCurrency(loan.totalInterest)}
                            {isBest && (
                              <Award className="h-4 w-4 inline ml-1 text-green-600" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    <tr className="border-b border-stone-100 bg-green-50">
                      <td className="py-3 px-4 font-medium text-stone-700">
                        Total Cost
                      </td>
                      {comparisonData.map((loan, index) => {
                        const bestTotal = getBestOption("total");
                        const isBest = bestTotal && loan.id === bestTotal.id;
                        return (
                          <td
                            key={index}
                            className={`py-3 px-4 text-center font-bold ${isBest ? "text-green-600" : ""}`}
                          >
                            {formatCurrency(loan.totalCost)}
                            {isBest && (
                              <Award className="h-4 w-4 inline ml-1 text-green-600" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Charts */}
        {comparisonData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Cost Comparison</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis
                      tickFormatter={(value) =>
                        `₹${safeToFixed(value / 100000, 0)}L`
                      }
                    />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="EMI" fill="#0F766E" name="Monthly EMI" />
                    <Bar
                      dataKey="Total Interest"
                      fill="#EA580C"
                      name="Total Interest"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Cost Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label={({ name, value }) =>
                        `${name}: ${formatCurrency(value)}`
                      }
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Features Comparison */}
        {comparisonData.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Features Comparison</CardTitle>
              <CardDescription>
                Key features and benefits of each loan option
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {comparisonData.map((loan, index) => (
                  <div
                    key={index}
                    className="p-6 border border-stone-200 rounded-lg"
                  >
                    <h3 className="font-semibold text-stone-900 mb-4">
                      {loan.name}
                    </h3>
                    <div className="space-y-2">
                      {loan.features && loan.features.length > 0 ? (
                        loan.features.map((feature, featureIndex) => (
                          <div
                            key={featureIndex}
                            className="flex items-center space-x-2"
                          >
                            <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                            <span className="text-sm text-stone-700">
                              {feature}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-stone-400 flex-shrink-0" />
                          <span className="text-sm text-stone-500">
                            No features specified
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recommendations */}
        {comparisonData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-primary" />
                <span>AI Recommendations</span>
              </CardTitle>
              <CardDescription>
                Based on your comparison, here are our recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <Award className="h-5 w-5 text-green-600" />
                    <h3 className="font-semibold text-green-900">Lowest EMI</h3>
                  </div>
                  {(() => {
                    const best = getBestOption("emi");
                    return best ? (
                      <div>
                        <p className="font-medium text-green-800">
                          {best.name}
                        </p>
                        <p className="text-sm text-green-700">
                          EMI: {formatCurrency(best.monthlyEMI)}
                        </p>
                        <p className="text-xs text-green-600 mt-2">
                          Best for monthly cash flow management
                        </p>
                      </div>
                    ) : null;
                  })()}
                </div>

                <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-blue-900">
                      Lowest Interest
                    </h3>
                  </div>
                  {(() => {
                    const best = getBestOption("interest");
                    return best ? (
                      <div>
                        <p className="font-medium text-blue-800">{best.name}</p>
                        <p className="text-sm text-blue-700">
                          Interest: {formatCurrency(best.totalInterest)}
                        </p>
                        <p className="text-xs text-blue-600 mt-2">
                          Best for minimizing interest payments
                        </p>
                      </div>
                    ) : null;
                  })()}
                </div>

                <div className="p-6 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <Calculator className="h-5 w-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-900">
                      Lowest Total Cost
                    </h3>
                  </div>
                  {(() => {
                    const best = getBestOption("total");
                    return best ? (
                      <div>
                        <p className="font-medium text-purple-800">
                          {best.name}
                        </p>
                        <p className="text-sm text-purple-700">
                          Total: {formatCurrency(best.totalCost)}
                        </p>
                        <p className="text-xs text-purple-600 mt-2">
                          Best overall value for money
                        </p>
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {comparisonData.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <GitCompare className="h-12 w-12 text-stone-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-stone-900 mb-2">
                No loans to compare
              </h3>
              <p className="text-stone-600 mb-4">
                Add loan options to start comparing different offers
              </p>
              <Button onClick={() => setShowAddForm(true)}>
                Add Your First Loan
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
