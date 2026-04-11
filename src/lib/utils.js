import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(number) {
  return new Intl.NumberFormat("en-IN").format(number);
}

export function formatPercentage(value, decimals = 1) {
  if (typeof value !== "number" || isNaN(value) || !isFinite(value)) {
    return "0%";
  }
  return `${value.toFixed(decimals)}%`;
}

export function safeToFixed(value, decimals = 1) {
  if (typeof value !== "number" || isNaN(value) || !isFinite(value)) {
    return "0";
  }
  return value.toFixed(decimals);
}

export function safeDivision(numerator, denominator, fallback = 0) {
  const num = Number(numerator) || 0;
  const den = Number(denominator) || 1;
  const result = num / den;

  if (isNaN(result) || !isFinite(result)) {
    return fallback;
  }

  return result;
}

export function safeCalculation(calculation, fallback = 0) {
  try {
    const result = calculation();
    if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
      return fallback;
    }
    return result;
  } catch (error) {
    return fallback;
  }
}

export function calculateEMI(principal, rate, tenure) {
  const monthlyRate = rate / (12 * 100);
  const emi =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
    (Math.pow(1 + monthlyRate, tenure) - 1);
  return Math.round(emi);
}

export function getEligibilityColor(status) {
  switch (status?.toLowerCase()) {
    case "eligible":
      return "text-green-600 bg-green-50 border-green-200";
    case "partially eligible":
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    case "not eligible":
      return "text-red-600 bg-red-50 border-red-200";
    default:
      return "text-gray-600 bg-gray-50 border-gray-200";
  }
}

export function getRiskColor(risk) {
  switch (risk?.toLowerCase()) {
    case "low":
      return "text-green-600 bg-green-50";
    case "medium":
      return "text-yellow-600 bg-yellow-50";
    case "high":
      return "text-red-600 bg-red-50";
    default:
      return "text-gray-600 bg-gray-50";
  }
}

export function getCreditScoreColor(score) {
  if (score >= 750) return "text-green-600";
  if (score >= 650) return "text-yellow-600";
  return "text-red-600";
}

export function getCreditScoreLabel(score) {
  if (score >= 750) return "Excellent";
  if (score >= 700) return "Good";
  if (score >= 650) return "Fair";
  if (score >= 600) return "Poor";
  return "Very Poor";
}

export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
