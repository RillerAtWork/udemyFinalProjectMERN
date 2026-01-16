import { useNavigate } from "react-router";
import { useAuth } from "../contexts/authContext.js";
import { AuthService } from "../apis/auth.api.js";
import { useCallback } from "react";

export const useForceLogout = () => {
  const navigate = useNavigate();
  const { setIsAuthenticated, setCurrentUser } = useAuth();

  const forceLogout = useCallback(async () => {
    try {
      await AuthService.logout();
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      navigate("/login", { replace: true });
    }
  }, [navigate, setIsAuthenticated, setCurrentUser]);

  return forceLogout;
};
