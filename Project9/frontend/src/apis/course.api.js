import axios from "axios";
import { zodValidator } from "../validators/zod.schema.mjs";
import { AuthService } from "./auth.api.js";
import { getAccessToken } from "../stores/authStore.js";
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
  },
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
  static async getCourseById(courseId) {
    const res = await axiosInstance.get(`${API_URL}/course/${courseId}`);
    return res.data;
  }
  static async createCourse(title, description, price) {
    const dataChecked = zodValidator.course({
      title: title?.trim(),
      description: description?.trim(),
      price: Number(price),
    });
    if (!dataChecked.success)
      throw zodValidator.treeifyError(dataChecked.error);
    return axiosInstance.post(`${API_URL}/course`, {
      title,
      description,
      price,
    });
  }
  static async editCourse(courseId, title, description, price) {
    const dataChecked = zodValidator.course({
      title: title?.trim(),
      description: description?.trim(),
      price: Number(price),
    });
    if (!dataChecked.success)
      throw zodValidator.treeifyError(dataChecked.error);
    console.log(dataChecked.data);
    return axiosInstance.patch(
      `${API_URL}/course/${courseId}`,
      dataChecked.data,
    );
  }
  static async deleteCourse(courseId) {
    return axiosInstance.delete(`${API_URL}/course/${courseId}`);
  }
}
