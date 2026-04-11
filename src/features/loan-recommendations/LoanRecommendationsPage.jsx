import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, ChevronDown, ChevronUp, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { loanRecommendationsApi } from './api';
import RecommendationCard from './components/RecommendationCard';
import BehavioralInsights from './components/BehavioralInsights';
import QuestionnaireForm from './components/QuestionnaireForm';

/**
 * AI Loan Recommendations Page
 * 
 * Feature: AI Loan Recommendations (F014)
 * API: /api/v2/loan-recommendations
 */

// Helper function to clean JSON artifacts from AI analysis summary
const cleanAnalysisSummary = (text) => {
  if (!text) return '';
  let clean = text;
  // Remove markdown code fences
  clean = clean.replace(/```json\s*/gi, '');
  clean = clean.replace(/```\s*/g, '');
  // Remove JSON opening/closing braces at start/end
  clean = clean.replace(/^\s*\{\s*/, '');
  clean = clean.replace(/\s*\}\s*$/, '');
  // Remove JSON field names like "analysis_summary": 
  clean = clean.replace(/"[a-z_]+"\s*:\s*/gi, '');
  // Remove leading/trailing quotes
  clean = clean.replace(/^["']|["']$/g, '');
  // Clean up double spaces and trim
  clean = clean.replace(/\s+/g, ' ').trim();
  return clean;
};

export default function LoanRecommendationsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [behavioralProfile, setBehavioralProfile] = useState(null);
  const [analysisSummary, setAnalysisSummary] = useState('');
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [selectedExplanation, setSelectedExplanation] = useState(null);
  const [cachedAt, setCachedAt] = useState(null);

  // Cache configuration
  const CACHE_KEY = `ai_recommendations_${user?.id || 'guest'}`;
  const CACHE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

  // Check API health on mount
  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      const health = await loanRecommendationsApi.healthCheck();
      setApiAvailable(health.status === 'healthy');
      if (health.status === 'healthy') {
        loadRecommendations();
      }
    } catch (error) {
      console.warn('v2 API not available:', error);
      setApiAvailable(false);
    }
  };

  // Try to load from cache first, then fetch if needed
  const loadRecommendations = async () => {
    // Check sessionStorage for cached data
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const cacheData = JSON.parse(cached);
        const now = Date.now();
        
        // Check if cache is still valid (not expired)
        if (cacheData.timestamp && (now - cacheData.timestamp) < CACHE_EXPIRY_MS) {
          console.log('Loading recommendations from cache');
          setRecommendations(cacheData.recommendations || []);
          setBehavioralProfile(cacheData.behavioralProfile);
          setAnalysisSummary(cacheData.analysisSummary || '');
          setCachedAt(new Date(cacheData.timestamp));
          return; // Use cached data
        } else {
          console.log('Cache expired, fetching fresh data');
        }
      }
    } catch (e) {
      console.warn('Error reading cache:', e);
    }

    // No valid cache, fetch fresh
    await fetchRecommendations();
  };

  const fetchRecommendations = async (forceRefresh = false) => {
    setLoading(true);
    try {
      const result = await loanRecommendationsApi.getRecommendations(5, true);
      if (result.success) {
        const recs = result.data.recommendations || [];
        const profile = result.data.behavioral_profile;
        const rawSummary = result.data.analysis_summary || '';
        const cleanSummary = cleanAnalysisSummary(rawSummary);

        setRecommendations(recs);
        setBehavioralProfile(profile);
        setAnalysisSummary(cleanSummary);
        setCachedAt(new Date());

        // Save to sessionStorage
        try {
          const cacheData = {
            recommendations: recs,
            behavioralProfile: profile,
            analysisSummary: cleanSummary,
            timestamp: Date.now()
          };
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
          console.log('Recommendations cached');
        } catch (e) {
          console.warn('Error saving to cache:', e);
        }

        if (forceRefresh) {
          toast.success('Recommendations refreshed!');
        }
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      toast.error('Failed to fetch recommendations');
    } finally {
      setLoading(false);
    }
  };

  // Force refresh handler - bypasses cache
  const handleRefresh = () => {
    sessionStorage.removeItem(CACHE_KEY);
    fetchRecommendations(true);
  };

  const handleQuestionnaireSubmit = async (questionnaire) => {
    setLoading(true);
    try {
      const result = await loanRecommendationsApi.analyzeWithQuestionnaire({
        questionnaire,
        include_reasoning: true,
        limit: 5
      });
      
      if (result.success) {
        const recs = result.data.recommendations || [];
        const profile = result.data.behavioral_profile;
        const cleanSummary = cleanAnalysisSummary(result.data.analysis_summary || '');
        
        setRecommendations(recs);
        setBehavioralProfile(profile);
        setAnalysisSummary(cleanSummary);
        setShowQuestionnaire(false);
        setCachedAt(new Date());
        
        // Save to sessionStorage
        try {
          const cacheData = {
            recommendations: recs,
            behavioralProfile: profile,
            analysisSummary: cleanSummary,
            timestamp: Date.now()
          };
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
        } catch (e) {
          console.warn('Error saving to cache:', e);
        }
        
        toast.success('Personalized recommendations generated!');
      }
    } catch (error) {
      console.error('Error analyzing:', error);
      toast.error('Failed to analyze preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleExplain = async (recommendationId) => {
    try {
      const result = await loanRecommendationsApi.explainRecommendation(recommendationId, 'full');
      if (result.success) {
        setSelectedExplanation(result.data);
      }
    } catch (error) {
      console.error('Error getting explanation:', error);
      toast.error('Failed to get explanation');
    }
  };

  if (!apiAvailable) {
    return (
      <div className="min-h-screen bg-stone-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-amber-600" />
            </div>
            <h2 className="text-xl font-semibold text-amber-800 mb-2">
              AI Recommendations Coming Soon
            </h2>
            <p className="text-sm text-amber-600">
              This feature is currently being deployed. Please check back later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl shadow-sm">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
                AI Loan Recommendations
              </h1>
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-stone-200 rounded-xl text-stone-700 hover:bg-stone-50 hover:border-stone-300 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh recommendations"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline text-sm font-medium">Refresh</span>
            </button>
          </div>
          <div className="flex items-center justify-between ml-14">
            <p className="text-stone-600">
              Personalized loan suggestions based on your profile and preferences
            </p>
            {cachedAt && !loading && (
              <span className="text-xs text-stone-400 hidden sm:block">
                Last updated: {cachedAt.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        {/* Analysis Summary */}
        {analysisSummary && (
          <div className="bg-gradient-to-r from-teal-600 to-teal-500 rounded-2xl p-6 mb-8 text-white shadow-lg">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/20 rounded-lg flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold mb-2">AI Analysis</h2>
                <p className="text-teal-50 text-sm sm:text-base leading-relaxed break-words">
                  {analysisSummary}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Behavioral Profile & Questionnaire */}
          <div className="lg:col-span-1 space-y-6">
            {/* Toggle Questionnaire */}
            <button
              onClick={() => setShowQuestionnaire(!showQuestionnaire)}
              className="w-full py-3.5 px-4 bg-white border border-stone-200 rounded-xl text-stone-700 font-medium hover:bg-stone-50 hover:border-stone-300 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>{showQuestionnaire ? 'Hide Preferences' : 'Customize Preferences'}</span>
              {showQuestionnaire ? (
                <ChevronUp className="w-4 h-4 text-stone-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-400" />
              )}
            </button>

            {/* Questionnaire Form */}
            {showQuestionnaire && (
              <QuestionnaireForm onSubmit={handleQuestionnaireSubmit} loading={loading} />
            )}

            {/* Behavioral Insights */}
            <BehavioralInsights profile={behavioralProfile} />
          </div>

          {/* Right Column - Recommendations */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-stone-900">
                Top Recommendations
              </h2>
              <button
                onClick={fetchRecommendations}
                disabled={loading}
                className="flex items-center gap-2 text-sm text-teal-600 hover:text-teal-700 disabled:opacity-50 font-medium transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {loading && recommendations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
                <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-stone-600">Analyzing your profile with AI...</p>
              </div>
            ) : recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                  <RecommendationCard 
                    key={rec.id || idx} 
                    recommendation={rec}
                    onExplain={handleExplain}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-stone-400" />
                </div>
                <p className="text-stone-600">
                  No recommendations available. Complete the questionnaire to get personalized suggestions.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Explanation Modal */}
        {selectedExplanation && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl">
              {/* Modal Header */}
              <div className="flex justify-between items-center p-6 border-b border-stone-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-50 rounded-lg">
                    <Sparkles className="w-5 h-5 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-stone-900">
                    Recommendation Analysis
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedExplanation(null)}
                  className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
                <div className="prose prose-stone prose-sm max-w-none prose-table:text-xs prose-th:bg-stone-100 prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2 prose-table:border-collapse prose-table:border prose-table:border-stone-200">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({node, ...props}) => <h1 className="text-xl font-bold text-stone-900 mt-4 mb-3" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-lg font-semibold text-stone-900 mt-4 mb-2 border-b border-stone-200 pb-2" {...props} />,
                      h3: ({node, ...props}) => <h3 className="text-base font-semibold text-stone-800 mt-3 mb-2" {...props} />,
                      p: ({node, ...props}) => <p className="text-stone-700 leading-relaxed mb-3" {...props} />,
                      strong: ({node, ...props}) => <strong className="text-stone-900 font-semibold" {...props} />,
                      table: ({node, ...props}) => (
                        <div className="overflow-x-auto my-4 rounded-lg border border-stone-200">
                          <table className="min-w-full divide-y divide-stone-200 text-sm" {...props} />
                        </div>
                      ),
                      thead: ({node, ...props}) => <thead className="bg-stone-50" {...props} />,
                      th: ({node, ...props}) => <th className="px-3 py-2 text-left text-xs font-semibold text-stone-700 uppercase tracking-wider border-b border-stone-200" {...props} />,
                      td: ({node, ...props}) => <td className="px-3 py-2 text-stone-600 border-b border-stone-100 align-top" {...props} />,
                      tr: ({node, ...props}) => <tr className="hover:bg-stone-50 transition-colors" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-1 text-stone-700 mb-3" {...props} />,
                      ol: ({node, ...props}) => <ol className="list-decimal list-inside space-y-1 text-stone-700 mb-3" {...props} />,
                      li: ({node, ...props}) => <li className="text-stone-700" {...props} />,
                      hr: ({node, ...props}) => <hr className="my-4 border-stone-200" {...props} />,
                      code: ({node, inline, ...props}) => 
                        inline ? (
                          <code className="bg-stone-100 text-stone-800 px-1.5 py-0.5 rounded text-sm" {...props} />
                        ) : (
                          <code className="block bg-stone-100 text-stone-800 p-3 rounded-lg text-sm overflow-x-auto" {...props} />
                        ),
                    }}
                  >
                    {selectedExplanation.explanation || 'No explanation available.'}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
