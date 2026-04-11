import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Auth Context
import { AuthProvider } from "./contexts/AuthContext";
import { useAuth } from "./contexts/AuthContext";

// Pages
import AuthPage from "./pages/AuthPage";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import ProfileSetup from "./pages/ProfileSetup";
import EMICalculator from "./pages/EMICalculator";
import EligibilityChecker from "./pages/EligibilityChecker";
import WhatIfSimulator from "./pages/WhatIfSimulator";
import CreditTracker from "./pages/CreditTracker";
import LoanComparison from "./pages/LoanComparison";
import SmartForecasting from "./pages/SmartForecasting";
import RealLoanBrowser from "./pages/RealLoanBrowser";
import CreditCardBrowser from "./pages/CreditCardBrowser";
import CreditImpactSimulator from "./pages/CreditImpactSimulator";
import CommunitySupport from "./pages/CommunitySupport";
import AdminPanel from "./pages/AdminPanel";

// v2 Features (F014)
import LoanRecommendationsPage from "./features/loan-recommendations/LoanRecommendationsPage";

// v2 Features (F015) - AI Financial Assistant
import AIAssistantPage from "./features/ai-assistant/AIAssistantPage";

// Components
import DockNavbar from "./components/DockNavbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import BackButtonHandler from "./components/BackButtonHandler";

function AuthGate({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function RootRedirect() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-2xl font-bold text-white">CW</span>
          </div>
          <p className="text-stone-600">Loading...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/auth" replace />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <BackButtonHandler />
        <div className="min-h-screen bg-background">
          <Routes>
            {/* Root: redirect based on auth state */}
            <Route path="/" element={<RootRedirect />} />

            {/* Auth: redirect to dashboard if already logged in */}
            <Route
              path="/auth"
              element={
                <AuthGate>
                  <AuthPage />
                </AuthGate>
              }
            />

            {/* Protected routes with DockNavbar and Footer */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <Dashboard />
                  </main>
                  <Footer />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile-setup"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <ProfileSetup />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/emi-calculator"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <EMICalculator />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/eligibility-checker"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <EligibilityChecker />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/what-if-simulator"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <WhatIfSimulator />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/credit-tracker"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <CreditTracker />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/loan-comparison"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <LoanComparison />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/smart-forecasting"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <SmartForecasting />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/real-loan-browser"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <RealLoanBrowser />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/credit-card-browser"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <CreditCardBrowser />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/credit-impact-simulator"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <CreditImpactSimulator />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/community-support"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <CommunitySupport />
                  </main>
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <AdminPanel />
                  </main>
                </ProtectedRoute>
              }
            />

            {/* v2 Feature: AI Loan Recommendations (F014) */}
            <Route
              path="/ai-recommendations"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <LoanRecommendationsPage />
                  </main>
                </ProtectedRoute>
              }
            />

            {/* v2 Feature: AI Financial Assistant (F015) */}
            <Route
              path="/ai-assistant"
              element={
                <ProtectedRoute>
                  <DockNavbar />
                  <main className="flex-1">
                    <AIAssistantPage />
                  </main>
                </ProtectedRoute>
              }
            />

            {/* Catch all route - redirect to landing page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#fff",
                color: "#1c1917",
                border: "1px solid #e7e5e4",
                borderRadius: "12px",
                padding: "16px",
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
