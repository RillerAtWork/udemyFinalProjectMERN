import { jwtDecode } from "jwt-decode";
let accessToken = null;

export const getAccessToken = () => accessToken;
export const getAccessTokenPayload = () =>
  getAccessToken() ? jwtDecode(getAccessToken()) : null;
export const setAccessToken = (newToken) => {
  accessToken = newToken;
};
