import axios from "axios";
import { AuthService } from "./auth.service";
import { getAccessToken } from "./authStore.mjs";
const API_URL = "http://localhost:8080/api";

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

axiosInstance.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    if (
      !err.response ||
      err.response?.status !== 401 ||
      err.response?.data?.error?.code !== "ACCESS_TOKEN_EXPIRED" ||
      originalRequest.url.includes("/user/refresh")
    ) {
      err.forceLogout = true;
      return Promise.reject(err);
    }

    if (originalRequest._retry) {
      err.forceLogout = true;
      return Promise.reject(err);
    }
    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = AuthService.refresh().finally(() => {
          refreshPromise = null;
        });
      }
      const newToken = (await refreshPromise) ?? getAccessToken();
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return axiosInstance(originalRequest);
    } catch (refreshErr) {
      await AuthService.logout();
      window.location.href = "/login";
      return Promise.reject(refreshErr);
    }
  }
);

export class CourseService {
  static async getAllCourses() {
    const res = await axiosInstance.get(`${API_URL}/course`);
    return res.data;
  }
  static async getCoursesByUser() {
    const res = await axiosInstance.get(`${API_URL}/course/me`);
    return res.data;
  }
  static async createCourse(title, description, price, instructor) {
    return axiosInstance.post(`${API_URL}/`, {
      title,
      description,
      price,
      instructor,
    });
  }
}
