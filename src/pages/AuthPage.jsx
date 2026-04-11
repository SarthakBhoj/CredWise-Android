import React, { useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoginForm from "../components/auth/LoginForm";
import SignupForm from "../components/auth/SignupForm";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const { login, signup, isAuthenticated } = useAuth();

  // Only redirect after a successful login, not immediately when isAuthenticated changes
  useEffect(() => {
    if (isAuthenticated && shouldRedirect) {
      // Small delay to ensure any error states are cleared
      const timer = setTimeout(() => {
        setShouldRedirect(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, shouldRedirect]);

  // Redirect if already authenticated and not during login process
  if (isAuthenticated && !loading && shouldRedirect) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (email, password, rememberMe = false) => {
    setLoading(true);
    setShouldRedirect(false); // Reset redirect flag

    try {
      const result = await login(email, password, rememberMe);

      if (result.success) {
        // Only set redirect flag on success, with a small delay to ensure UI updates
        setTimeout(() => {
          setShouldRedirect(true);
        }, 500); // Give time for success messages to show
      } else {
        // Don't redirect on failure, let the error display
        setShouldRedirect(false);
      }

      return result;
    } catch (error) {
      setShouldRedirect(false); // Ensure no redirect on error
      return { success: false, error: "An unexpected error occurred" };
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (email, password, fullName) => {
    setLoading(true);
    setShouldRedirect(false); // Reset redirect flag

    try {
      const result = await signup(email, password, fullName);

      if (result.success) {
        setShouldRedirect(true); // Only set redirect flag on success
      }

      return result;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Fixed status bar cover */}
      <div
        className="fixed top-0 left-0 right-0 z-50 bg-white"
        style={{ height: 'max(var(--status-bar-height, 0px), env(safe-area-inset-top, 0px), 72px)' }}
      />

      {/* Scrollable content pushed below the status bar cover */}
      <div
        className="flex items-center justify-center min-h-screen p-4 py-6 bg-white"
        style={{ paddingTop: 'max(var(--status-bar-height, 0px), env(safe-area-inset-top, 0px), 80px)' }}
      >
      <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        {/* Left side - Branding */}
        <div className="hidden lg:block">
          <div className="text-center lg:text-left">
            <Link
              to="/"
              className="flex items-center justify-center lg:justify-start mb-8 hover:opacity-80 transition-opacity"
            >
              <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center mr-4">
                <span className="text-2xl font-bold text-white">CW</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-stone-900">CredWise</h1>
                <p className="text-stone-600">
                  AI-Powered Financial Intelligence
                </p>
              </div>
            </Link>

            <h2 className="text-4xl font-bold text-stone-900 mb-6">
              Your Smart Financial Companion
            </h2>

            <p className="text-xl text-stone-600 mb-8">
              Make informed financial decisions with our AI-powered credit
              analysis, personalized recommendations, and transparent loan
              guidance.
            </p>

            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center mr-3">
                  <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                </div>
                <span className="text-stone-700">
                  Explainable AI credit scoring
                </span>
              </div>
              <div className="flex items-center">
                <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center mr-3">
                  <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                </div>
                <span className="text-stone-700">
                  Personalized financial recommendations
                </span>
              </div>
              <div className="flex items-center">
                <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center mr-3">
                  <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                </div>
                <span className="text-stone-700">Advanced fraud detection</span>
              </div>
              <div className="flex items-center">
                <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center mr-3">
                  <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                </div>
                <span className="text-stone-700">
                  Real-time market intelligence
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Auth Forms */}
        <div className="w-full">
          {/* Mobile branding */}
          <div className="lg:hidden text-center mb-8">
            <Link
              to="/"
              className="flex items-center justify-center mb-4 hover:opacity-80 transition-opacity"
            >
              <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center mr-3">
                <span className="text-xl font-bold text-white">CW</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-stone-900">CredWise</h1>
                <p className="text-stone-600 text-sm">
                  AI-Powered Financial Intelligence
                </p>
              </div>
            </Link>
          </div>

          {isLogin ? (
            <LoginForm
              onLogin={handleLogin}
              onSwitchToSignup={() => setIsLogin(false)}
              loading={loading}
            />
          ) : (
            <SignupForm
              onSignup={handleSignup}
              onSwitchToLogin={() => setIsLogin(true)}
              loading={loading}
            />
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default AuthPage;
