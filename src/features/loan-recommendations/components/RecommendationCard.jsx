import React from 'react';
import { TrendingUp, Clock, DollarSign, Target, ChevronRight, Check, AlertCircle } from 'lucide-react';

/**
 * Recommendation Card Component
 * Displays a single loan recommendation with match score and details
 */
export default function RecommendationCard({ recommendation, onExplain }) {
  const {
    id,
    loan_type,
    provider,
    interest_rate_range,
    max_amount,
    tenure_range,
    match_score,
    behavioral_fit,
    risk_score,
    features = [],
    considerations = [],
    short_reason
  } = recommendation;

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 0.6) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreBg = (score) => {
    if (score >= 0.8) return 'from-emerald-500 to-teal-500';
    if (score >= 0.6) return 'from-amber-500 to-orange-500';
    return 'from-red-500 to-rose-500';
  };

  const formatAmount = (amount) => {
    if (!amount) return 'N/A';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)} L`;
    return `₹${amount.toLocaleString()}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg hover:border-stone-300 transition-all duration-200">
      {/* Header with Match Score */}
      <div className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-stone-900 truncate">{loan_type || 'Loan'}</h3>
            <p className="text-sm text-stone-500 truncate">{provider || 'Provider'}</p>
          </div>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border ${getScoreColor(match_score)} flex-shrink-0`}>
            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getScoreBg(match_score)}`} />
            {Math.round((match_score || 0) * 100)}% Match
          </div>
        </div>

        {/* Key Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-stone-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-3.5 h-3.5 text-stone-400" />
              <span className="text-xs text-stone-500 uppercase tracking-wide">Interest</span>
            </div>
            <p className="text-sm font-semibold text-stone-900 truncate">{interest_rate_range || 'N/A'}</p>
          </div>
          <div className="bg-stone-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-3.5 h-3.5 text-stone-400" />
              <span className="text-xs text-stone-500 uppercase tracking-wide">Max Amount</span>
            </div>
            <p className="text-sm font-semibold text-stone-900 truncate">{formatAmount(max_amount)}</p>
          </div>
          <div className="bg-stone-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              <span className="text-xs text-stone-500 uppercase tracking-wide">Tenure</span>
            </div>
            <p className="text-sm font-semibold text-stone-900 truncate">{tenure_range || 'N/A'}</p>
          </div>
          <div className="bg-stone-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-3.5 h-3.5 text-stone-400" />
              <span className="text-xs text-stone-500 uppercase tracking-wide">Fit Score</span>
            </div>
            <p className="text-sm font-semibold text-stone-900">{Math.round((behavioral_fit || 0) * 100)}%</p>
          </div>
        </div>

        {/* Reason */}
        {short_reason && (
          <p className="text-sm text-stone-600 leading-relaxed mb-4 line-clamp-2">
            {short_reason}
          </p>
        )}

        {/* Features */}
        {features.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-stone-500 uppercase tracking-wide mb-2 font-medium">Features</p>
            <div className="flex flex-wrap gap-2">
              {features.slice(0, 3).map((feature, idx) => (
                <span 
                  key={idx} 
                  className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-lg border border-teal-100"
                >
                  <Check className="w-3 h-3" />
                  <span className="truncate max-w-[120px]">{feature}</span>
                </span>
              ))}
              {features.length > 3 && (
                <span className="text-xs text-stone-400 px-2 py-1">
                  +{features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Considerations */}
        {considerations.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-stone-500 uppercase tracking-wide mb-2 font-medium">Consider</p>
            <ul className="space-y-1.5">
              {considerations.slice(0, 2).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-stone-600">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 p-4 sm:p-5 bg-stone-50 border-t border-stone-100">
        <button
          onClick={() => onExplain && onExplain(id)}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-gradient-to-r from-teal-600 to-teal-500 text-white font-medium rounded-xl hover:from-teal-700 hover:to-teal-600 transition-all shadow-sm"
        >
          View Full Analysis
          <ChevronRight className="w-4 h-4" />
        </button>
        <button className="px-4 py-2.5 text-sm border border-stone-200 text-stone-700 font-medium rounded-xl hover:bg-white hover:border-stone-300 transition-all">
          Compare
        </button>
      </div>
    </div>
  );
}
