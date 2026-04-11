import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Brain,
  Calculator,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Building2,
  CreditCard,
  MessageSquare,
  LogOut,
  Settings,
  Sparkles,
  Activity,
  LineChart,
  ChevronRight,
  Home,
  User,
  GitCompare,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import "./DockNavbar.css";

const navigation = [
  {
    name: "Dashboard",
    shortName: "Home",
    href: "/dashboard",
    icon: Home,
    color: "from-teal-500 to-emerald-500",
  },
  {
    name: "EMI Calculator",
    shortName: "EMI",
    href: "/emi-calculator",
    icon: Calculator,
    color: "from-blue-500 to-indigo-500",
  },
  {
    name: "Eligibility Check",
    shortName: "Eligible",
    href: "/eligibility-checker",
    icon: CheckCircle,
    color: "from-green-500 to-emerald-500",
  },
  {
    name: "Smart Forecasting",
    shortName: "Forecast",
    href: "/smart-forecasting",
    icon: TrendingUp,
    color: "from-purple-500 to-violet-500",
  },
  {
    name: "Credit Tracker",
    shortName: "Tracker",
    href: "/credit-tracker",
    icon: LineChart,
    color: "from-orange-500 to-amber-500",
  },
  {
    name: "Impact Simulator",
    shortName: "Impact",
    href: "/credit-impact-simulator",
    icon: Activity,
    color: "from-rose-500 to-pink-500",
  },
  {
    name: "AI Recommend",
    shortName: "AI Rec",
    href: "/ai-recommendations",
    icon: Sparkles,
    color: "from-yellow-500 to-orange-500",
  },
  {
    name: "AI Assistant",
    shortName: "AI Chat",
    href: "/ai-assistant",
    icon: Brain,
    color: "from-cyan-500 to-blue-500",
  },
  {
    name: "Loan Browser",
    shortName: "Loans",
    href: "/real-loan-browser",
    icon: Building2,
    color: "from-slate-500 to-gray-600",
  },
  {
    name: "Credit Cards",
    shortName: "Cards",
    href: "/credit-card-browser",
    icon: CreditCard,
    color: "from-fuchsia-500 to-purple-500",
  },
  {
    name: "What-If Sim",
    shortName: "What-If",
    href: "/what-if-simulator",
    icon: GitCompare,
    color: "from-indigo-500 to-blue-600",
  },
  {
    name: "Community",
    shortName: "Forum",
    href: "/community-support",
    icon: MessageSquare,
    color: "from-teal-400 to-cyan-500",
  },
];

export default function DockNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const bottomNavRef = useRef(null);
  const [showScrollHint, setShowScrollHint] = useState(true);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  };

  // Filter navigation items based on user permissions
  const filteredNavigation = navigation.filter((item) => {
    if (item.href === "/admin" && !user?.is_admin) {
      return false;
    }
    return true;
  });

  // Auto-scroll to active item in bottom nav
  useEffect(() => {
    if (bottomNavRef.current) {
      const activeItem = bottomNavRef.current.querySelector(".bottom-nav-active");
      if (activeItem) {
        activeItem.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    }
  }, [location.pathname]);

  // Hide scroll hint after first interaction
  useEffect(() => {
    const handleScroll = () => setShowScrollHint(false);
    const nav = bottomNavRef.current;
    if (nav) {
      nav.addEventListener("scroll", handleScroll, { once: true });
    }
    // Also hide after 4 seconds
    const timer = setTimeout(() => setShowScrollHint(false), 4000);
    return () => {
      if (nav) nav.removeEventListener("scroll", handleScroll);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {/* ===== TOP HEADER BAR ===== */}
      <header className="credwise-header">
        {/* Status bar safe area spacer */}
        <div className="safe-area-top" />
        
        <div className="header-content">
          <nav className="header-nav" aria-label="Global">
            {/* LEFT: Logo */}
            <div className="header-logo-group">
              <Link to="/" className="header-logo-link">
                <div className="header-logo-icon">
                  <span className="header-logo-text">CW</span>
                </div>
                <span className="header-logo-name">CredWise</span>
              </Link>
            </div>

            {/* CENTER: Desktop Navigation - Pill Style */}
            <div className="desktop-nav-wrapper">
              <div className="desktop-nav-scroll scrollbar-hide">
                {filteredNavigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`desktop-nav-item ${isActive ? "desktop-nav-active" : ""}`}
                      title={item.name}
                    >
                      <Icon className="desktop-nav-icon" />
                      <span className={`desktop-nav-label ${isActive ? "desktop-nav-label-visible" : ""}`}>
                        {item.shortName}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Actions */}
            <div className="header-actions">
              {/* Mobile hamburger */}
              <button
                type="button"
                className="mobile-menu-btn lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              >
                <span className="sr-only">Open main menu</span>
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              {/* User avatar */}
              {user && (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="user-avatar-btn"
                  >
                    <div className="user-avatar">
                      <span className="user-avatar-letter">
                        {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    </div>
                    <div className="user-info hidden sm:block">
                      <p className="user-name">{user.full_name}</p>
                      <p className="user-role">
                        {user.is_admin ? "Admin" : "User"}
                      </p>
                    </div>
                  </button>

                  {/* User dropdown */}
                  {userMenuOpen && (
                    <div className="user-dropdown">
                      <div className="user-dropdown-header">
                        <p className="user-dropdown-name">{user.full_name}</p>
                        <p className="user-dropdown-email">{user.email}</p>
                        {user.is_admin && (
                          <span className="user-dropdown-badge">Admin</span>
                        )}
                      </div>
                      <div className="user-dropdown-body">
                        <Link
                          to="/profile-setup"
                          className="user-dropdown-item"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings className="h-4 w-4 opacity-50" />
                          <span>Profile Settings</span>
                        </Link>
                        {user.is_admin && (
                          <Link
                            to="/admin"
                            className="user-dropdown-item"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Settings className="h-4 w-4 opacity-50" />
                            <span>Admin Panel</span>
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="user-dropdown-item user-dropdown-logout"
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

      {/* ===== MOBILE FULLSCREEN MENU ===== */}
      {mobileMenuOpen && (
        <div className="mobile-overlay-menu">
          <div className="mobile-overlay-backdrop" onClick={() => setMobileMenuOpen(false)} />
          <div className="mobile-overlay-panel">
            {/* Panel Header */}
            <div className="mobile-panel-header">
              <Link to="/" className="header-logo-link" onClick={() => setMobileMenuOpen(false)}>
                <div className="header-logo-icon">
                  <span className="header-logo-text">CW</span>
                </div>
                <span className="header-logo-name">CredWise</span>
              </Link>
              <button
                type="button"
                className="mobile-close-btn"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* User Profile Card */}
            {user && (
              <div className="mobile-user-card">
                <div className="mobile-user-avatar">
                  <span>{user.full_name?.charAt(0)?.toUpperCase() || "U"}</span>
                </div>
                <div className="mobile-user-info">
                  <p className="mobile-user-name">{user.full_name}</p>
                  <p className="mobile-user-email">{user.email}</p>
                  {user.is_admin && (
                    <span className="mobile-user-badge">Admin</span>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Items */}
            <div className="mobile-nav-list">
              <p className="mobile-nav-section-title">Navigation</p>
              {filteredNavigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`mobile-nav-item ${isActive ? "mobile-nav-active" : ""}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className={`mobile-nav-icon-box bg-gradient-to-br ${item.color}`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <span className="mobile-nav-label">{item.name}</span>
                    <ChevronRight className={`h-4 w-4 ml-auto transition-colors ${isActive ? "text-teal-500" : "text-stone-300"}`} />
                  </Link>
                );
              })}
            </div>

            {/* Bottom Actions */}
            <div className="mobile-nav-bottom">
              <Link
                to="/profile-setup"
                className="mobile-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className="mobile-nav-icon-box bg-gradient-to-br from-stone-400 to-stone-500">
                  <User className="h-4 w-4 text-white" />
                </div>
                <span className="mobile-nav-label">Profile Settings</span>
                <ChevronRight className="h-4 w-4 ml-auto text-stone-300" />
              </Link>
              {user?.is_admin && (
                <Link
                  to="/admin"
                  className="mobile-nav-item"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="mobile-nav-icon-box bg-gradient-to-br from-stone-400 to-stone-500">
                    <Settings className="h-4 w-4 text-white" />
                  </div>
                  <span className="mobile-nav-label">Admin Panel</span>
                  <ChevronRight className="h-4 w-4 ml-auto text-stone-300" />
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="mobile-nav-item mobile-logout-btn"
              >
                <div className="mobile-nav-icon-box bg-gradient-to-br from-red-400 to-red-500">
                  <LogOut className="h-4 w-4 text-white" />
                </div>
                <span className="mobile-nav-label text-red-600">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MOBILE BOTTOM NAVIGATION BAR (Scrollable, ALL items) ===== */}
      <div className="bottom-nav-container lg:hidden">
        <div className="bottom-nav-bar" ref={bottomNavRef}>
          {filteredNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className={`bottom-nav-item ${isActive ? "bottom-nav-active" : ""}`}
              >
                <div className={`bottom-nav-icon-wrap ${isActive ? `bg-gradient-to-br ${item.color}` : ""}`}>
                  <Icon className="bottom-nav-icon" />
                </div>
                <span className="bottom-nav-label">{item.shortName}</span>
                {isActive && <div className="bottom-nav-dot" />}
              </button>
            );
          })}
        </div>
        {/* Scroll hint indicator */}
        {showScrollHint && (
          <div className="bottom-nav-scroll-hint">
            <ChevronRight className="h-3 w-3 animate-pulse" />
          </div>
        )}
      </div>

      {/* Click outside to close user menu */}
      {userMenuOpen && (
        <div
          className="fixed inset-0 z-[90]"
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </>
  );
}
