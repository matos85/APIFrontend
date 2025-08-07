// API configuration - using local Express server for development
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// For development, you can override this to use the local Express server
// export const API_BASE_URL = '/api';

export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};
