
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Attach authentication token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("adminToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Extract error message
export const errorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again"
    );
};

export default api;
