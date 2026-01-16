import axios from "axios";
import { setAccessToken } from "./authStore.mjs";
const API_URL = "http://localhost:8080/api";

export class AuthService {
  static async login(userEmail, userPassword) {
    const res = await axios.post(
      `${API_URL}/user/login`,
      {
        userEmail,
        userPassword,
      },
      { withCredentials: true }
    );
    setAccessToken(res.data.accessToken);
    return res.data;
  }

  static async refresh() {
    const res = await axios.post(
      `${API_URL}/user/refresh`,
      {},
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    setAccessToken(res.data.accessToken);
    return res.data.accessToken;
  }
  static async logout() {
    const res = await axios.post(
      `${API_URL}/user/logout`,
      {},
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    console.log(res.status);
    setAccessToken(null);
  }
  static async register(userName, userEmail, userPassword, userRole) {
    return axios.post(`${API_URL}/user/register`, {
      userName,
      userEmail,
      userPassword,
      userRole,
    });
  }
}
