import axios from "axios";
import { setAccessToken } from "../stores/authStore.js";
import { zodValidator } from "../validators/zod.schema.mjs";
const API_URL = "http://localhost:8080/api";

let internalRefreshPromise = null;
export class AuthService {
  static async login(userEmail, userPassword) {
    const dataChecked = zodValidator.login({
      userEmail: userEmail.trim().toLowerCase(),
      userPassword,
    });
    if (!dataChecked.success)
      throw zodValidator.treeifyError(dataChecked.error);
    const res = await axios.post(`${API_URL}/user/login`, dataChecked.data, {
      withCredentials: true,
    });
    setAccessToken(res.data.accessToken);
    return res.data;
  }

  static async refresh() {
    if (internalRefreshPromise) return internalRefreshPromise;

    internalRefreshPromise = axios
      .post(
        `${API_URL}/user/refresh`,
        {},
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
        },
      )
      .then((res) => {
        const token = res.data.accessToken;
        setAccessToken(token);
        return token;
      })
      .finally(() => {
        internalRefreshPromise = null;
      });
    return internalRefreshPromise;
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
      },
    );
    console.log(res.status);
    setAccessToken(null);
  }
  static async register(userName, userEmail, userPassword, userRole) {
    const dataChecked = zodValidator.register({
      userName: userName.trim(),
      userEmail: userEmail.trim().toLowerCase(),
      userPassword,
      userRole,
    });
    if (!dataChecked.success)
      throw zodValidator.treeifyError(dataChecked.error);
    return axios.post(`${API_URL}/user/register`, dataChecked.data);
  }
}
