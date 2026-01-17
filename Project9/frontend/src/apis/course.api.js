import axios from "axios";
import { zodValidator } from "../validators/zod.schema.mjs";
import { AuthService } from "./auth.api.js";
import { getAccessToken } from "../stores/authStore.js";
const API_URL = "http://localhost:8080/api";

let refreshPromise = null;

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

axiosInstance.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;
    if (
      !err.response ||
      err.response?.status !== 401 ||
      err.response?.data?.code !== "ACCESS_TOKEN_EXPIRED" ||
      originalRequest.url.includes("/user/refresh")
    ) {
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
      console.log(refreshErr);
      if (refreshErr.response?.data?.code !== "TOKEN_ROTATED_RECENTLY")
        refreshErr.forceLogout = true;
      return Promise.reject(refreshErr);
    }
  },
);

export class CourseService {
  static async getAllCourses() {
    const res = await axiosInstance.get("/course");
    return res.data;
  }
  static async getCoursesByUser() {
    const res = await axiosInstance.get("/course/me");
    return res.data;
  }
  static async getCourseAvailable() {
    const res = await axiosInstance.get("/course/available");
    return res.data;
  }
  static async getCourseById(courseId) {
    const res = await axiosInstance.get(`/course/${courseId}`);
    return res.data;
  }
  static async searchCourseByName(courseName) {
    const res = await axiosInstance.get(`/course/search?q=${courseName}`);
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
    return axiosInstance.post("/course", {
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
    return axiosInstance.patch(`/course/${courseId}`, dataChecked.data);
  }
  static async deleteCourse(courseId) {
    return axiosInstance.delete(`/course/${courseId}`);
  }

  static async enrollCourse(courseId) {
    const res = await axiosInstance.post(`/course/enroll/${courseId}`);
    return res.data;
  }
  static async dropCourse(courseId) {
    const res = await axiosInstance.post(`/course/drop/${courseId}`);
    return res.data;
  }
}
