import axios from "axios";
import { MockApiService, USE_MOCK_DATA } from "./mockData";

const getMobileAdaptedUrl = (url) => {
    // If the app is running via Capacitor and the backend URL points to localhost,
    // we automatically swap it for our host machine's IP (from ipconfig) so it works on devices/emulators.
    // We do this dynamically in memory WITHOUT changing your .env file.
    // If we are accessing this from another device (non-localhost hostname)
    // or via Capacitor, and the API points to localhost, swap for the host IP.
    const isRemote = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
    const isCapacitor = !!window.Capacitor;

    if ((isCapacitor || isRemote) && url.includes('localhost')) {
        console.log(`🌐 Remote/Device access detected! Auto-routing localhost to host IP: 172.16.1.28`);
        return url.replace('localhost', '172.16.1.28');
    }
    return url;
};

const API_BASE_URL = getMobileAdaptedUrl(
    import.meta.env.VITE_API_URL || "http://172.16.1.28:8000/api"
);

console.log("🔧 API Configuration Debug:");
console.log("   VITE_API_URL:", import.meta.env.VITE_API_URL);
console.log("   API_BASE_URL:", API_BASE_URL);

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor for auth tokens
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("credwise_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("credwise_token");
            window.location.href = "/auth";
        }
        return Promise.reject(error);
    },
);

// Enhanced API endpoints with mock data fallback
export const apiEndpoints = {
    // Health check
    health: () => api.get("/"),

    // Authentication (always use real API)
    login: (data) => api.post("/auth/login", data),
    signup: (data) => api.post("/auth/signup", data),
    getCurrentUser: () => api.get("/auth/me"),
    logout: () => api.post("/auth/logout"),

    // User Profile with fallback
    async createProfile(data) {
        if (USE_MOCK_DATA) {
            return MockApiService.createProfile(data);
        }

        try {
            return await api.post("/user/profile", data);
        } catch (error) {
            console.warn("Profile API unavailable, using mock data:", error.message);
            return MockApiService.createProfile(data);
        }
    },

    async getProfile(id) {
        if (USE_MOCK_DATA) {
            return MockApiService.getUserProfile(id);
        }

        try {
            return await api.get(`/user/profile/${id}`);
        } catch (error) {
            console.warn("Profile API unavailable, using mock data:", error.message);
            return MockApiService.getUserProfile(id);
        }
    },

    async getAllProfiles() {
        if (USE_MOCK_DATA) {
            return MockApiService.getAllProfiles();
        }

        try {
            return await api.get("/user/profiles");
        } catch (error) {
            console.warn("Profiles API unavailable, using mock data:", error.message);
            return MockApiService.getAllProfiles();
        }
    },

    async updateProfile(id, data) {
        if (USE_MOCK_DATA) {
            return MockApiService.createProfile(data);
        }

        try {
            return await api.put(`/user/profile/${id}`, data);
        } catch (error) {
            console.warn(
                "Profile update API unavailable, using mock data:",
                error.message,
            );
            return MockApiService.createProfile(data);
        }
    },

    // EMI Calculator with fallback
    async calculateEMI(data) {
        if (USE_MOCK_DATA) {
            return MockApiService.calculateEMI(data);
        }

        try {
            return await api.post("/emi/calculate", data);
        } catch (error) {
            console.warn("EMI API unavailable, using mock data:", error.message);
            return MockApiService.calculateEMI(data);
        }
    },

    // Loan Eligibility with fallback
    async checkEligibility(data) {
        if (USE_MOCK_DATA) {
            return MockApiService.checkEligibility(data);
        }

        try {
            return await api.post("/loan/eligibility", data);
        } catch (error) {
            console.warn(
                "Eligibility API unavailable, using mock data:",
                error.message,
            );
            return MockApiService.checkEligibility(data);
        }
    },

    // What-If Simulator with fallback
    async simulateWhatIf(data) {
        if (USE_MOCK_DATA) {
            return MockApiService.calculateEMI(data);
        }

        try {
            return await api.post("/simulate/whatif", data);
        } catch (error) {
            console.warn(
                "Simulation API unavailable, using mock data:",
                error.message,
            );
            return MockApiService.calculateEMI(data);
        }
    },

    // Credit Score with fallback
    async getCreditScore(userId) {
        if (USE_MOCK_DATA) {
            return MockApiService.getCreditScore(userId);
        }

        try {
            return await api.get(`/credit/score/${userId}`);
        } catch (error) {
            console.warn(
                "Credit score API unavailable, using mock data:",
                error.message,
            );
            return MockApiService.getCreditScore(userId);
        }
    },

    // Credit Score Simulation
    simulateMonthlyCredit: (data = {}) =>
        api.post("/credit/simulate-month", data),
    simulateCreditImpact: (data) => api.post("/credit/impact-simulation", data),
    getCreditHistory: (userId) => api.get(`/credit/history/${userId}`),

    // AI Endpoints (with basic fallbacks)
    aiCreditAnalysis: (data) => api.post("/ai/credit-analysis", data),
    aiPersonalizedRecommendations: (data) =>
        api.post("/ai/personalized-recommendations", data),
    aiFraudDetection: (data) => api.post("/ai/fraud-detection", data),
    aiMarketIntelligence: () => api.get("/ai/market-intelligence"),
    aiLoanProductRecommendations: (data) =>
        api.post("/ai/loan-product-recommendations", data),
    aiMarketOpportunityAnalysis: (data) =>
        api.post("/ai/market-opportunity-analysis", data),

    // Admin Endpoints
    setUserCreditScore: (data) => api.post("/admin/set-credit-score", data),
    getAdminProfiles: () => api.get("/admin/user-profiles"),
};

export { api };
export default api;
