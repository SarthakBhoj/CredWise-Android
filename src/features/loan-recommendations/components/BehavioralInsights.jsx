import React from 'react';
import { TrendingUp, Shield, PieChart, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

/**
 * Behavioral Insights Component
 * Displays computed behavioral profile with visual indicators
 */
export default function BehavioralInsights({ profile }) {
  if (!profile) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-stone-100 rounded-lg">
            <Activity className="w-5 h-5 text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900">
            Your Financial Profile
          </h3>
        </div>
        <div className="py-8 text-center">
          <p className="text-sm text-stone-500">
            Complete the questionnaire to see your behavioral profile
          </p>
        </div>
      </div>
    );
  }

  const {
    savings_rate = 0,
    expense_volatility = 'moderate',
    debt_management_score = 0,
    financial_discipline = 'moderate',
    risk_score = 0.5,
    debt_to_income_ratio = 0,
    risk_factors = []
  } = profile;

  const getDisciplineConfig = (discipline) => {
    const configs = {
      excellent: { color: 'bg-emerald-500', bgColor: 'bg-emerald-50', textColor: 'text-emerald-700', label: 'Excellent' },
      good: { color: 'bg-teal-500', bgColor: 'bg-teal-50', textColor: 'text-teal-700', label: 'Good' },
      moderate: { color: 'bg-amber-500', bgColor: 'bg-amber-50', textColor: 'text-amber-700', label: 'Moderate' },
      needs_improvement: { color: 'bg-red-500', bgColor: 'bg-red-50', textColor: 'text-red-700', label: 'Needs Work' }
    };
    return configs[discipline] || configs.moderate;
  };

  const disciplineConfig = getDisciplineConfig(financial_discipline);

  const getBarColor = (value, thresholds = { good: 50, warning: 30 }) => {
    if (value >= thresholds.good) return 'bg-emerald-500';
    if (value >= thresholds.warning) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 bg-teal-50 rounded-lg">
          <Activity className="w-5 h-5 text-teal-600" />
        </div>
        <h3 className="text-lg font-semibold text-stone-900">
          Your Financial Profile
        </h3>
      </div>

      {/* Financial Discipline Badge */}
      <div className={`flex items-center gap-3 p-3 rounded-xl ${disciplineConfig.bgColor} mb-5`}>
        <div className={`w-3 h-3 rounded-full ${disciplineConfig.color}`} />
        <span className={`text-sm font-semibold ${disciplineConfig.textColor}`}>
          Financial Discipline: {disciplineConfig.label}
        </span>
      </div>

      {/* Metrics */}
      <div className="space-y-4 mb-5">
        {/* Savings Rate */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-stone-400" />
              <span className="text-sm text-stone-600">Savings Rate</span>
            </div>
            <span className="text-sm font-bold text-stone-900">{savings_rate}%</span>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${getBarColor(savings_rate)}`}
              style={{ width: `${Math.min(savings_rate, 100)}%` }}
            />
          </div>
        </div>

        {/* Debt Management */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-stone-400" />
              <span className="text-sm text-stone-600">Debt Management</span>
            </div>
            <span className="text-sm font-bold text-stone-900">{debt_management_score}/100</span>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-teal-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${debt_management_score}%` }}
            />
          </div>
        </div>

        {/* Debt to Income */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-stone-400" />
              <span className="text-sm text-stone-600">Debt-to-Income</span>
            </div>
            <span className="text-sm font-bold text-stone-900">{debt_to_income_ratio}%</span>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                debt_to_income_ratio < 30 ? 'bg-emerald-500' : 
                debt_to_income_ratio < 50 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(debt_to_income_ratio, 100)}%` }}
            />
          </div>
        </div>

        {/* Risk Score (inverted for display - lower is better) */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-stone-400" />
              <span className="text-sm text-stone-600">Safety Score</span>
            </div>
            <span className="text-sm font-bold text-stone-900">{Math.round((1 - risk_score) * 100)}%</span>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                risk_score < 0.3 ? 'bg-emerald-500' : 
                risk_score < 0.5 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${(1 - risk_score) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Risk Factors */}
      {risk_factors.length > 0 && (
        <div className="border-t border-stone-100 pt-4 mb-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-stone-700 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Areas to Improve
          </h4>
          <ul className="space-y-2">
            {risk_factors.slice(0, 3).map((factor, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-stone-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                <span className="line-clamp-2">{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Expense Pattern */}
      <div className="p-3 bg-teal-50 rounded-xl border border-teal-100">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <p className="text-sm text-teal-800">
            <span className="font-medium">Expense Pattern:</span>{' '}
            {expense_volatility === 'low' ? 'Stable and predictable' : 
             expense_volatility === 'moderate' ? 'Moderately variable' : 
             'Highly variable'}
          </p>
        </div>
      </div>
    </div>
  );
}
