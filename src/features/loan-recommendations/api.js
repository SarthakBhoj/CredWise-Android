/**
 * AI Loan Recommendations v2 API Client
 * 
 * Feature: AI Loan Recommendations (F014)
 * Endpoints: /api/v2/loan-recommendations/*
 */

import { api } from '../../lib/api';

const V2_BASE = '/v2/loan-recommendations';

/**
 * v2 Loan Recommendations API
 */
export const loanRecommendationsApi = {
  /**
   * Get personalized loan recommendations
   * @param {number} limit - Maximum recommendations to return (1-10)
   * @param {boolean} includeReasoning - Include LLM analysis
   */
  getRecommendations: async (limit = 5, includeReasoning = true) => {
    const response = await api.get(V2_BASE, {
      params: { limit, include_reasoning: includeReasoning }
    });
    return response.data;
  },

  /**
   * Get deep analysis with questionnaire
   * @param {Object} data - Request data with questionnaire
   */
  analyzeWithQuestionnaire: async (data) => {
    const response = await api.post(`${V2_BASE}/analyze`, data);
    return response.data;
  },

  /**
   * Get full reasoning chain explanation
   * @param {string} recommendationId - ID of recommendation to explain
   * @param {string} detailLevel - 'basic', 'detailed', or 'full'
   */
  explainRecommendation: async (recommendationId, detailLevel = 'full') => {
    const response = await api.post(`${V2_BASE}/explain`, {
      recommendation_id: recommendationId,
      detail_level: detailLevel
    });
    return response.data;
  },

  /**
   * Get user's behavioral profile
   */
  getBehavioralProfile: async () => {
    const response = await api.get(`${V2_BASE}/behavioral-profile`);
    return response.data;
  },

  /**
   * Health check for v2 API
   */
  healthCheck: async () => {
    const response = await api.get(`${V2_BASE}/health`);
    return response.data;
  }
};

export default loanRecommendationsApi;
