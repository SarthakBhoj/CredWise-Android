/**
 * Feature Flags Configuration
 * 
 * Centralized feature flag management for v2+ features.
 */

export const FEATURE_FLAGS = {
  // AI Loan Recommendations (F014)
  V2_AI_LOAN_RECOMMENDATIONS: import.meta.env.VITE_ENABLE_AI_LOAN_RECO === 'true',
};

/**
 * Check if a feature is enabled
 * @param {string} featureName - Feature flag name
 * @returns {boolean}
 */
export function isFeatureEnabled(featureName) {
  return FEATURE_FLAGS[featureName] || false;
}

export default FEATURE_FLAGS;
