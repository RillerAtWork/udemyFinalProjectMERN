import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { getAccessToken, setAccessToken } from "./authStore.mjs";
const API_URL = "http://localhost:8080/api/user";

export class AuthService {
  static async login(userEmail, userPassword) {
    const res = await axios.post(
      `${API_URL}/login`,
      {
        userEmail,
        userPassword,
      },
      { withCredentials: true }
    );
    setAccessToken(res.data.accessToken);
    return jwtDecode(getAccessToken());
  }

  static async refresh() {
    const res = await axios.post(
      `${API_URL}/refresh`,
      {},
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    setAccessToken(res.data.accessToken);
    return jwtDecode(getAccessToken());
  }
  static async logout() {
    const res = await axios.post(
      `${API_URL}/logout`,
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
    return axios.post(`${API_URL}/register`, {
      userName,
      userEmail,
      userPassword,
      userRole,
    });
  }
}
