/**
 * Debug utility for conditional logging
 * Set VITE_DEBUG_MODE=true in .env to enable debug logging
 * Set VITE_DEBUG_MODE=false in .env to disable debug logging
 */

const DEBUG_MODE = import.meta.env.VITE_DEBUG_MODE === "true";

export const debug = {
  log: (...args) => {
    if (DEBUG_MODE) {
      console.log(...args);
    }
  },

  error: (...args) => {
    if (DEBUG_MODE) {
      console.error(...args);
    }
  },

  warn: (...args) => {
    if (DEBUG_MODE) {
      console.warn(...args);
    }
  },

  info: (...args) => {
    if (DEBUG_MODE) {
      console.info(...args);
    }
  },

  // For production errors that should always be logged
  forceError: (...args) => {
    console.error(...args);
  },

  // Check if debug mode is enabled
  isEnabled: () => DEBUG_MODE,
};

export default debug;
