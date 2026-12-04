import axios from "axios";
import { deleteItem, getItem, setItem } from "../utils/secureStorage";

const api = axios.create({
  baseURL: "http://localhost:8000",
  timeout: 100000,
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await getItem("access");
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.log(`failed to read token ${error}`);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await getItem("refresh");
        if (!refreshToken) throw new Error("No refresh token available");

        const refreshResponse = await axios.post(
          `${api.defaults.baseURL}/auth/token/refresh/`,
          {
            refresh: refreshToken,
          },
        );

        const data = refreshResponse.data ?? {};
        const accessToken = data.access_token;
        const nextRefreshToken = data.refresh_token;

        if (!accessToken) {
          throw new Error("Refresh response missing access token");
        }

        await setItem("access", accessToken);
        if (nextRefreshToken) {
          await setItem("refresh", nextRefreshToken);
        }

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api.request(originalRequest);
      } catch (refreshError) {
        console.log(`refresh error ===============================${refreshError}`);
        await deleteItem("access");
        await deleteItem("refresh");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
