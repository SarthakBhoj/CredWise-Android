import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { apiEndpoints } from "../lib/api";
import debug from "../lib/debug";

export const useOnboarding = () => {
  const { user } = useAuth();
  const [onboardingStatus, setOnboardingStatus] = useState({
    isRequired: false,
    isLoading: true,
    hasProfile: false,
    profileData: null,
    showReminder: false,
  });

  useEffect(() => {
    if (user) {
      checkOnboardingStatus();
    } else {
      // Clear onboarding status when no user
      setOnboardingStatus({
        isRequired: false,
        isLoading: false,
        hasProfile: false,
        profileData: null,
        showReminder: false,
      });
    }
  }, [user?.id]); // Use user.id to trigger when user actually changes

  const checkOnboardingStatus = async () => {
    if (!user) {
      setOnboardingStatus((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    // Admin users don't need onboarding - they should use admin panel
    if (user.is_admin) {
      setOnboardingStatus({
        isRequired: false,
        isLoading: false,
        hasProfile: true, // Admins don't need personal profiles
        profileData: null,
        showReminder: false,
      });
      return;
    }

    try {
      setOnboardingStatus((prev) => ({ ...prev, isLoading: true }));

      // Add a small delay to prevent rapid state changes
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Check if user has completed profile
      const profilesResponse = await apiEndpoints.getAllProfiles();
      const userProfiles = profilesResponse.data || [];

      const hasProfile = userProfiles.length > 0;
      const profileData = hasProfile ? userProfiles[0] : null;

      // If we have a profile, automatically mark onboarding as completed
      if (hasProfile) {
        localStorage.setItem(`onboarding_completed_${user.id}`, "true");
        localStorage.removeItem(`onboarding_skipped_${user.id}`);
      }

      // Check if this is first login (you can track this in localStorage or user data)
      const hasSeenOnboarding = localStorage.getItem(
        `onboarding_completed_${user.id}`,
      );
      const isFirstLogin = !hasSeenOnboarding && !hasProfile;

      // Check if user skipped onboarding but still needs to complete profile
      const hasSkippedOnboarding = localStorage.getItem(
        `onboarding_skipped_${user.id}`,
      );
      const showReminder = hasSkippedOnboarding && !hasProfile;

      debug.log("Onboarding Status Check:", {
        userId: user.id,
        hasProfile,
        hasSeenOnboarding,
        isFirstLogin,
        showReminder,
        profileCount: userProfiles.length,
      });

      setOnboardingStatus({
        isRequired: isFirstLogin,
        isLoading: false,
        hasProfile,
        profileData,
        showReminder,
      });
    } catch (error) {
      debug.error("Error checking onboarding status:", error);

      // If API fails, check localStorage and be more conservative
      const hasSeenOnboarding = localStorage.getItem(
        `onboarding_completed_${user.id}`,
      );

      // If user has completed onboarding before, assume they have a profile
      const assumeHasProfile = !!hasSeenOnboarding;

      setOnboardingStatus({
        isRequired: !hasSeenOnboarding,
        isLoading: false,
        hasProfile: assumeHasProfile,
        profileData: null,
        showReminder: false,
      });
    }
  };

  const completeOnboarding = (profileData) => {
    // Mark onboarding as completed
    localStorage.setItem(`onboarding_completed_${user.id}`, "true");

    // Remove skip flag if it exists
    localStorage.removeItem(`onboarding_skipped_${user.id}`);

    setOnboardingStatus((prev) => ({
      ...prev,
      isRequired: false,
      hasProfile: true,
      profileData,
      showReminder: false,
    }));
  };

  const skipOnboarding = () => {
    // Mark onboarding as skipped (but not completed)
    localStorage.setItem(`onboarding_skipped_${user.id}`, "true");

    setOnboardingStatus((prev) => ({
      ...prev,
      isRequired: false,
      showReminder: true,
    }));
  };

  const dismissReminder = () => {
    setOnboardingStatus((prev) => ({
      ...prev,
      showReminder: false,
    }));
  };

  const restartOnboarding = () => {
    // Clear all onboarding flags
    localStorage.removeItem(`onboarding_completed_${user.id}`);
    localStorage.removeItem(`onboarding_skipped_${user.id}`);

    setOnboardingStatus((prev) => ({
      ...prev,
      isRequired: true,
      showReminder: false,
    }));
  };

  return {
    ...onboardingStatus,
    completeOnboarding,
    skipOnboarding,
    dismissReminder,
    restartOnboarding,
    checkOnboardingStatus, // Export this for manual refresh
  };
};
