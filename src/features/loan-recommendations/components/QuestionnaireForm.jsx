import React, { useState } from 'react';
import { Sparkles, Target, Clock, Shield, DollarSign, HelpCircle } from 'lucide-react';

/**
 * Questionnaire Form Component
 * Collects user preferences for personalized recommendations
 */
export default function QuestionnaireForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    loan_purpose: 'personal',
    preferred_tenure_months: 36,
    risk_tolerance: 'moderate',
    priority: 'low_emi',
    urgency: 'flexible',
    previous_loan_experience: null,
    preferred_emi_percentage: 30
  });

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-teal-50 rounded-lg">
          <HelpCircle className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-stone-900">
            Tell Us Your Preferences
          </h3>
          <p className="text-sm text-stone-500">
            Help us find the best loan options for you
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Loan Purpose */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
            <Target className="w-4 h-4 text-stone-400" />
            Loan Purpose
          </label>
          <select
            name="loan_purpose"
            value={formData.loan_purpose}
            onChange={handleChange}
            className="w-full px-4 py-2.5 border border-stone-200 rounded-xl bg-white text-stone-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
          >
            <option value="personal">Personal Expenses</option>
            <option value="home">Home Purchase</option>
            <option value="education">Education</option>
            <option value="business">Business</option>
            <option value="vehicle">Vehicle Purchase</option>
            <option value="medical">Medical Expenses</option>
            <option value="wedding">Wedding</option>
            <option value="travel">Travel</option>
            <option value="debt_consolidation">Debt Consolidation</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Preferred Tenure */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
            <Clock className="w-4 h-4 text-stone-400" />
            Preferred Tenure
            <span className="ml-auto text-teal-600 font-semibold">{formData.preferred_tenure_months} months</span>
          </label>
          <input
            type="range"
            name="preferred_tenure_months"
            min="12"
            max="120"
            step="6"
            value={formData.preferred_tenure_months}
            onChange={handleChange}
            className="w-full h-2 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
          <div className="flex justify-between text-xs text-stone-400 mt-1">
            <span>1 year</span>
            <span>5 years</span>
            <span>10 years</span>
          </div>
        </div>

        {/* Risk Tolerance */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
            <Shield className="w-4 h-4 text-stone-400" />
            Risk Tolerance
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['low', 'moderate', 'high'].map((level) => (
              <label key={level} className="cursor-pointer">
                <input
                  type="radio"
                  name="risk_tolerance"
                  value={level}
                  checked={formData.risk_tolerance === level}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div className={`p-3 text-center rounded-xl border-2 transition-all ${
                  formData.risk_tolerance === level 
                    ? 'border-teal-500 bg-teal-50 text-teal-700' 
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}>
                  <span className="text-sm font-medium capitalize">{level}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
            <Sparkles className="w-4 h-4 text-stone-400" />
            What's Your Priority?
          </label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full px-4 py-2.5 border border-stone-200 rounded-xl bg-white text-stone-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
          >
            <option value="low_emi">Lowest EMI</option>
            <option value="low_interest">Lowest Interest Rate</option>
            <option value="quick_approval">Quick Approval</option>
            <option value="flexible_tenure">Flexible Tenure</option>
            <option value="max_amount">Maximum Loan Amount</option>
          </select>
        </div>

        {/* Max EMI Percentage */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
            <DollarSign className="w-4 h-4 text-stone-400" />
            Max EMI % of Income
            <span className="ml-auto text-teal-600 font-semibold">{formData.preferred_emi_percentage}%</span>
          </label>
          <input
            type="range"
            name="preferred_emi_percentage"
            min="10"
            max="50"
            step="5"
            value={formData.preferred_emi_percentage}
            onChange={handleChange}
            className="w-full h-2 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
          <div className="flex justify-between text-xs text-stone-400 mt-1">
            <span>10%</span>
            <span>30%</span>
            <span>50%</span>
          </div>
        </div>

        {/* Previous Loan Experience */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 mb-2">
            Have you taken loans before?
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[{ value: true, label: 'Yes' }, { value: false, label: 'No' }].map((opt) => (
              <label key={String(opt.value)} className="cursor-pointer">
                <input
                  type="radio"
                  name="previous_loan_experience"
                  value={String(opt.value)}
                  checked={formData.previous_loan_experience === opt.value}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    previous_loan_experience: e.target.value === 'true'
                  }))}
                  className="sr-only"
                />
                <div className={`p-3 text-center rounded-xl border-2 transition-all ${
                  formData.previous_loan_experience === opt.value
                    ? 'border-teal-500 bg-teal-50 text-teal-700'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}>
                  <span className="text-sm font-medium">{opt.label}</span>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full py-3 bg-gradient-to-r from-teal-600 to-teal-500 text-white font-semibold rounded-xl hover:from-teal-700 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Get Personalized Recommendations
          </>
        )}
      </button>
    </form>
  );
}
