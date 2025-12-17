// axiosClient.ts
import axios from "axios";

const axiosClient = axios.create({
    baseURL: "https://ecommerce-nodejs-production-4abd.up.railway.app/api",
    withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("token"); // from saveToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default axiosClient;
