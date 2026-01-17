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

    internalRefreshPromise = (async () => {
      try {
        const res = await axios.post(
          `${API_URL}/user/refresh`,
          {},
          {
            withCredentials: true,
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        setAccessToken(res.data.accessToken);
        return res.data.accessToken;
      } catch (err) {
        if (
          err.response?.status === 429 ||
          err.response?.data?.code === "TOO_MANY_REQUESTS"
        ) {
          console.warn("觸發限流，等待1秒後重試...");
          await new Promise((resolve) => setTimeout(resolve, 1000));
          return this.refresh();
        }
        throw err;
      } finally {
        internalRefreshPromise = null;
      }
    })();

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
