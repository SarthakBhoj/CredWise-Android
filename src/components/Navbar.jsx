import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Brain,
  User,
  Calculator,
  CheckCircle,
  TrendingUp,
  BarChart3,
  GitCompare,
  Building2,
  CreditCard,
  MessageSquare,
  LogOut,
  Settings,
  Sparkles,
} from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";
import { useAuth } from "../contexts/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    shortName: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    name: "EMI Calculator",
    shortName: "EMI Calc",
    href: "/emi-calculator",
    icon: Calculator,
  },
  {
    name: "Eligibility Check",
    shortName: "Eligibility",
    href: "/eligibility-checker",
    icon: CheckCircle,
  },
  {
    name: "Smart Forecasting",
    shortName: "Forecast",
    href: "/smart-forecasting",
    icon: TrendingUp,
  },
   {
    name: "AI Recommendations",
    shortName: "AI Recommendations",
    href: "/ai-recommendations",
    icon: Sparkles,
  },
  {
    name: "AI Assistant",
    shortName: "Assistant",
    href: "/ai-assistant",
    icon: Brain,
  },
  {
    name: "Real Loan Browser",
    shortName: "Real Loans",
    href: "/real-loan-browser",
    icon: Building2,
  },
  {
    name: "Credit Card Finder",
    shortName: "Credit Cards",
    href: "/credit-card-browser",
    icon: CreditCard,
  },
  {
    name: "Community Support",
    shortName: "Community",
    href: "/community-support",
    icon: MessageSquare,
  },
  {
    name: "What-If Simulator",
    shortName: "What-If",
    href: "/what-if-simulator",
    icon: Brain,
  },
  {
    name: "Credit Tracker",
    shortName: "Credit",
    href: "/credit-tracker",
    icon: BarChart3,
  },
  {
    name: "Loan Comparison",
    shortName: "Compare",
    href: "/loan-comparison",
    icon: GitCompare,
  },
  {
    name: "Admin Panel",
    shortName: "Admin",
    href: "/admin",
    icon: Settings,
  },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-stone-200 sticky top-0 z-[100] w-full">
      <div className="w-full px-4 lg:px-6 xl:px-8">
        <nav
          className="flex items-center justify-between py-4 w-full"
          aria-label="Global"
        >
          {/* LEFT: Logo */}
          <div className="flex items-center flex-shrink-0">
            <Link to="/" className="-m-1.5 p-1.5 flex items-center space-x-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 shadow-sm">
                <span className="text-sm font-bold text-white">CW</span>
              </div>
              <span className="text-xl font-heading font-bold text-stone-900 tracking-tight">
                {import.meta.env.VITE_APP_NAME || "CredWise"}
              </span>
            </Link>
          </div>

          {/* CENTER: Navigation Links - Icons expand on hover to show names */}
          <div className="hidden lg:flex lg:gap-x-1 xl:gap-x-2 flex-1 justify-center max-w-5xl mx-4 overflow-x-auto scrollbar-hide">
            {navigation.map((item) => {
              const Icon = item.icon;

              // Hide admin panel for non-admin users
              if (item.href === "/admin" && !user?.is_admin) {
                return null;
              }

              const isActive = location.pathname === item.href;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "group flex items-center justify-center gap-2 text-sm font-medium leading-6 py-2 px-3 rounded-xl transition-all duration-300 ease-out whitespace-nowrap flex-shrink-0",
                    isActive
                      ? "text-teal-600 bg-teal-50 shadow-sm"
                      : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                  )}
                  title={item.name}
                >
                  <Icon className={cn(
                    "h-5 w-5 flex-shrink-0 transition-transform duration-300",
                    "group-hover:scale-110"
                  )} />
                  <span className={cn(
                    "max-w-0 overflow-hidden opacity-0 transition-all duration-300 ease-out",
                    "group-hover:max-w-[120px] group-hover:opacity-100",
                    isActive && "max-w-[120px] opacity-100"
                  )}>
                    {item.shortName}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* RIGHT: Profile Menu */}
          <div className="flex items-center flex-shrink-0">
            {/* Mobile menu button */}
            <div className="flex lg:hidden mr-3">
              <button
                type="button"
                className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-stone-700 hover:text-stone-900 hover:bg-stone-50 transition-colors"
                onClick={() => setMobileMenuOpen(true)}
              >
                <span className="sr-only">Open main menu</span>
                <Menu className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            {user && (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-3 text-sm font-medium text-stone-700 hover:text-stone-900 px-3 py-2.5 rounded-lg hover:bg-stone-50 transition-all duration-200 border border-transparent hover:border-stone-200"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-white text-sm font-semibold">
                      {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  </div>
                  <div className="hidden sm:block text-left min-w-0">
                    <p className="truncate max-w-32 font-medium">
                      {user.full_name}
                    </p>
                    <p className="text-xs text-stone-500 truncate max-w-32">
                      {user.is_admin ? "Admin" : "User"}
                    </p>
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-stone-200 py-2 z-50 backdrop-blur-sm">
                    <div className="px-4 py-3 border-b border-stone-100">
                      <p className="text-sm font-semibold text-stone-900 truncate">
                        {user.full_name}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        {user.email}
                      </p>
                      {user.is_admin && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800 mt-1">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="py-1">
                      <Link
                        to="/profile-setup"
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 hover:text-stone-900 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Settings className="h-4 w-4 text-stone-500" />
                        <span>Profile Settings</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>

    {/* Mobile menu - MOVED TO ROOT LEVEL */}
    {mobileMenuOpen && (
      <div className="lg:hidden relative">
        <div className="fixed inset-0 z-[150] bg-stone-900/20 backdrop-blur-sm" />
        <div className="fixed inset-y-0 right-0 z-[160] w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-stone-900/10 shadow-2xl flex flex-col h-screen">
          <div className="flex items-center justify-between">
            <Link to="/" className="-m-1.5 p-1.5 flex items-center space-x-2" onClick={() => setMobileMenuOpen(false)}>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-600">
                <span className="text-sm font-bold text-white">CW</span>
              </div>
              <span className="text-xl font-heading font-bold text-stone-900">
                {import.meta.env.VITE_APP_NAME || "CredWise"}
              </span>
            </Link>
            <button
              type="button"
              className="-m-2.5 rounded-md p-2.5 text-stone-700 hover:text-stone-900 hover:bg-stone-50 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="sr-only">Close menu</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-6 flow-root flex-1">
            <div className="-my-6 divide-y divide-stone-500/10">
              {user && (
                <div className="py-6">
                  <div className="flex items-center space-x-4 px-3 py-3 bg-stone-50 rounded-lg">
                    <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                      <span className="text-white font-semibold text-lg">
                        {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-stone-900 truncate">
                        {user.full_name}
                      </p>
                      <p className="text-sm text-stone-500 truncate">
                        {user.email}
                      </p>
                      {user.is_admin && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800 mt-1">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1 py-6">
                {navigation.map((item) => {
                  const Icon = item.icon;

                  // Hide admin panel for non-admin users
                  if (item.href === "/admin" && !user?.is_admin) {
                    return null;
                  }

                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={cn(
                        "flex items-center space-x-4 rounded-lg px-4 py-3 text-base font-medium leading-7 transition-colors",
                        location.pathname === item.href
                          ? "text-teal-600 bg-teal-50"
                          : "text-stone-900 hover:bg-stone-50",
                      )}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="py-6 space-y-1">
                <Link
                  to="/profile-setup"
                  className="flex items-center space-x-4 rounded-lg px-4 py-3 text-base font-medium leading-7 text-stone-900 hover:bg-stone-50 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Settings className="h-5 w-5 flex-shrink-0 text-stone-500" />
                  <span>Profile Settings</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-4 rounded-lg px-4 py-3 text-base font-medium leading-7 text-red-600 hover:bg-red-50 w-full text-left transition-colors"
                >
                  <LogOut className="h-5 w-5 flex-shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Click outside to close user menu */}
    {userMenuOpen && (
      <div
        className="fixed inset-0 z-[105]"
        onClick={() => setUserMenuOpen(false)}
      />
    )}
    </>
  );
}
