// Client-side base URL configuration
// Matches server/config/baseUrl.ts logic

const getBaseUrl = (): string => {
  // Check if we're running in development/test environment on Replit
  const isReplit = window.location.hostname.includes('replit.dev');
  
  if (isReplit) {
    // Use the current Replit URL for testing
    return window.location.origin;
  }
  
  // For production or other environments, use window.location.origin
  return window.location.origin;
};

export const BASE_URL = getBaseUrl();

// Optional debug log
console.log('[client] BASE_URL =', BASE_URL);