// Mock data service for CredWise frontend
// Use this when backend is not available or for testing

export const mockUserProfile = {
  id: "demo-profile-1",
  user_id: "demo-user-1",
  name: "Demo User",
  email: "demo@credwise.com",
  age: 28,
  monthly_income: 75000,
  monthly_expenses: 35000,
  existing_emis: 5000,
  employment_type: "salaried",
  credit_score: 720,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const mockCreditScores = [
  {
    id: "score-1",
    user_id: "demo-user-1",
    score: 650,
    month: "Jan",
    factors: {
      payment_history: "Fair",
      credit_utilization: "Medium",
      credit_age: "Moderate",
      account_mix: "Good",
      new_credit: "Low",
    },
    timestamp: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "score-2",
    user_id: "demo-user-1",
    score: 665,
    month: "Feb",
    factors: {
      payment_history: "Fair",
      credit_utilization: "Medium",
      credit_age: "Moderate",
      account_mix: "Good",
      new_credit: "Low",
    },
    timestamp: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "score-3",
    user_id: "demo-user-1",
    score: 680,
    month: "Mar",
    factors: {
      payment_history: "Good",
      credit_utilization: "Medium",
      credit_age: "Moderate",
      account_mix: "Good",
      new_credit: "Low",
    },
    timestamp: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "score-4",
    user_id: "demo-user-1",
    score: 695,
    month: "Apr",
    factors: {
      payment_history: "Good",
      credit_utilization: "Low",
      credit_age: "Moderate",
      account_mix: "Good",
      new_credit: "Low",
    },
    timestamp: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "score-5",
    user_id: "demo-user-1",
    score: 710,
    month: "May",
    factors: {
      payment_history: "Good",
      credit_utilization: "Low",
      credit_age: "Moderate",
      account_mix: "Good",
      new_credit: "Low",
    },
    timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "score-6",
    user_id: "demo-user-1",
    score: 720,
    month: "Jun",
    factors: {
      payment_history: "Good",
      credit_utilization: "Low",
      credit_age: "Moderate",
      account_mix: "Good",
      new_credit: "Low",
    },
    timestamp: new Date().toISOString(),
  },
];

export const mockLoanApplications = [
  {
    id: "loan-1",
    user_id: "demo-user-1",
    loan_type: "personal",
    amount: 500000,
    tenure_months: 36,
    interest_rate: 12.5,
    status: "approved",
    monthly_emi: 16680,
    applied_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    approved_date: new Date(
      Date.now() - 25 * 24 * 60 * 60 * 1000,
    ).toISOString(),
  },
  {
    id: "loan-2",
    user_id: "demo-user-1",
    loan_type: "home",
    amount: 2500000,
    tenure_months: 240,
    interest_rate: 8.5,
    status: "under_review",
    monthly_emi: 24158,
    applied_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockFinancialGoals = [
  {
    id: "goal-1",
    user_id: "demo-user-1",
    goal_type: "credit_score",
    target_value: 750,
    current_value: 720,
    target_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    description: "Improve credit score to 750 for better loan rates",
    status: "in_progress",
    created_at: new Date().toISOString(),
  },
  {
    id: "goal-2",
    user_id: "demo-user-1",
    goal_type: "debt_reduction",
    target_value: 0,
    current_value: 5000,
    target_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    description: "Pay off existing EMIs to improve debt-to-income ratio",
    status: "in_progress",
    created_at: new Date().toISOString(),
  },
];

export const mockRecommendations = [
  {
    id: "rec-1",
    type: "credit_improvement",
    title: "Reduce Credit Utilization",
    description:
      "Your credit utilization is at 45%. Try to keep it below 30% for better credit scores.",
    priority: "high",
    action: "Pay down credit card balances",
    impact: "Could improve credit score by 20-30 points",
  },
  {
    id: "rec-2",
    type: "loan_opportunity",
    title: "Pre-approved Personal Loan",
    description:
      "You're pre-approved for a personal loan up to ₹7.5L at 11.5% interest rate.",
    priority: "medium",
    action: "Apply now for instant approval",
    impact: "Lower interest rate than current loans",
  },
  {
    id: "rec-3",
    type: "investment",
    title: "Start SIP Investment",
    description:
      "With your current savings capacity, consider starting a ₹5,000 monthly SIP.",
    priority: "low",
    action: "Explore mutual fund options",
    impact: "Build wealth for future goals",
  },
];

// Mock API service
export class MockApiService {
  static async getUserProfile(userId) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { data: mockUserProfile };
  }

  static async getAllProfiles() {
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Check if user has completed onboarding or has a stored profile
    const userId = "demo-user-1"; // This should match the logged-in user
    const hasCompletedOnboarding = localStorage.getItem(
      `onboarding_completed_${userId}`,
    );
    const storedProfile = localStorage.getItem(`user_profile_${userId}`);

    // Only return profile if onboarding is completed or profile exists
    if (hasCompletedOnboarding || storedProfile) {
      const profile = storedProfile
        ? JSON.parse(storedProfile)
        : mockUserProfile;
      return { data: [profile] };
    }

    // Return empty array if no profile exists (triggers onboarding)
    return { data: [] };
  }

  static async createProfile(profileData) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const userId = "demo-user-1"; // This should match the logged-in user
    const newProfile = {
      ...mockUserProfile,
      ...profileData,
      id: `profile-${Date.now()}`,
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Store the profile in localStorage for persistence
    localStorage.setItem(`user_profile_${userId}`, JSON.stringify(newProfile));

    return {
      data: newProfile,
    };
  }

  static async getCreditScore(userId) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { data: mockCreditScores };
  }

  static async getLoanApplications(userId) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return { data: mockLoanApplications };
  }

  static async getFinancialGoals(userId) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { data: mockFinancialGoals };
  }

  static async getRecommendations(userId) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return { data: mockRecommendations };
  }

  static async calculateEMI(loanData) {
    await new Promise((resolve) => setTimeout(resolve, 200));

    const { principal, interest_rate, tenure_months } = loanData;
    const monthlyRate = interest_rate / (12 * 100);
    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure_months)) /
      (Math.pow(1 + monthlyRate, tenure_months) - 1);

    return {
      data: {
        monthly_emi: Math.round(emi),
        total_interest: Math.round(emi * tenure_months - principal),
        total_payment: Math.round(emi * tenure_months),
        loan_type: loanData.loan_type,
        principal,
        interest_rate,
        tenure_months,
      },
    };
  }

  static async checkEligibility(eligibilityData) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const { monthly_income, monthly_expenses, existing_emis, loan_amount } =
      eligibilityData;
    const disposableIncome = monthly_income - monthly_expenses - existing_emis;
    const emiRatio = (existing_emis / monthly_income) * 100;

    let eligible = true;
    let reasons = [];
    let risk_factors = [];
    let suggestions = [];

    if (emiRatio > 50) {
      eligible = false;
      risk_factors.push("EMI to income ratio exceeds 50%");
      suggestions.push("Reduce existing EMIs or increase income");
    } else {
      reasons.push("EMI to income ratio is within acceptable limits");
    }

    if (disposableIncome < loan_amount * 0.1) {
      eligible = false;
      risk_factors.push("Insufficient disposable income");
      suggestions.push("Consider a smaller loan amount");
    }

    return {
      data: {
        status: eligible ? "Eligible" : "Not Eligible",
        eligible,
        reasons,
        risk_factors,
        suggestions,
        max_eligible_amount: Math.min(loan_amount, disposableIncome * 60),
        recommended_tenure: 36,
      },
    };
  }
}

// Configuration flag to enable/disable mock data
export const USE_MOCK_DATA =
  import.meta.env.MODE === "development" &&
  import.meta.env.VITE_USE_MOCK_DATA === "true";
