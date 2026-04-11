import { create } from "zustand";
import { persist } from "zustand/middleware";

const useStore = create(
  persist(
    (set, get) => ({
      // User state
      user: null,
      isAuthenticated: false,

      // UI state
      loading: false,
      error: null,

      // Financial data
      userProfile: null,
      creditScore: null,
      loanEligibility: null,
      emiCalculation: null,
      whatIfResults: null,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setLoading: (loading) => set({ loading }),

      setError: (error) => set({ error }),

      clearError: () => set({ error: null }),

      setUserProfile: (profile) => set({ userProfile: profile }),

      setCreditScore: (score) => set({ creditScore: score }),

      setLoanEligibility: (eligibility) =>
        set({ loanEligibility: eligibility }),

      setEmiCalculation: (calculation) => set({ emiCalculation: calculation }),

      setWhatIfResults: (results) => set({ whatIfResults: results }),

      // Reset all data
      reset: () => {
        // Clear the state
        set({
          user: null,
          isAuthenticated: false,
          userProfile: null,
          creditScore: null,
          loanEligibility: null,
          emiCalculation: null,
          whatIfResults: null,
          error: null,
        });

        // Only clear the persisted storage on logout, not on every login
        // This preserves user-specific data like onboarding completion
      },

      // Complete reset for logout - clears everything including persistence
      fullReset: () => {
        // Clear the state
        set({
          user: null,
          isAuthenticated: false,
          userProfile: null,
          creditScore: null,
          loanEligibility: null,
          emiCalculation: null,
          whatIfResults: null,
          error: null,
        });

        // Clear persisted storage completely
        localStorage.removeItem("credwise-storage");
      },

      // Computed values
      getFinancialHealth: () => {
        const { userProfile, creditScore } = get();
        if (!userProfile || !creditScore) return null;

        // Safe calculations with fallbacks
        const monthlyIncome = Number(userProfile.monthly_income) || 0;
        const monthlyExpenses = Number(userProfile.monthly_expenses) || 0;
        const existingEmis = Number(userProfile.existing_emis) || 0;
        const score = Number(creditScore) || 0;

        if (monthlyIncome <= 0) return null; // Can't calculate without income

        const incomeStability =
          userProfile.employment_type === "salaried" ? 85 : 65;

        // Safe debt burden calculation
        const debtRatio = (existingEmis / monthlyIncome) * 100 * 2;
        const debtBurden = Math.max(0, Math.min(100, 100 - debtRatio));

        // Safe spending discipline calculation
        const expenseRatio = (monthlyExpenses / monthlyIncome) * 100 * 1.5;
        const spendingDiscipline = Math.max(
          0,
          Math.min(100, 100 - expenseRatio),
        );

        // Safe credit behavior calculation
        const creditBehavior = Math.min(100, Math.max(0, (score / 850) * 100));

        // Calculate overall with validation
        const overall =
          (incomeStability + debtBurden + spendingDiscipline + creditBehavior) /
          4;

        return {
          incomeStability: Math.round(incomeStability),
          debtBurden: Math.round(debtBurden),
          spendingDiscipline: Math.round(spendingDiscipline),
          creditBehavior: Math.round(creditBehavior),
          overall: Math.round(overall),
        };
      },
    }),
    {
      name: "credwise-storage",
      partialize: (state) => ({
        // Only persist authentication state, not user-specific data
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        // Remove userProfile from persistence - it should be loaded fresh for each user
      }),
    },
  ),
);

export default useStore;
