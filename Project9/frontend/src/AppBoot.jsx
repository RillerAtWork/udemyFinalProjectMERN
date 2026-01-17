import { useEffect, useRef, useState } from "react";
import { RouterProvider } from "react-router";
import { useAuth } from "./contexts/authContext.js";
import { AuthService } from "./apis/auth.api.js";
import { getAccessTokenPayload, setAccessToken } from "./stores/authStore.js";
import { router } from "./routers/index.jsx";

function AppBoot() {
  const [authReady, setAuthReady] = useState(false);
  const { setIsAuthenticated, setCurrentUser } = useAuth();
  const loading = useRef(false);

  useEffect(() => {
    if (loading.current) return;
    loading.current = true;

    const initAuth = async () => {
      await new Promise((r) => setTimeout(r, 100));
      try {
        await AuthService.refresh();
        setIsAuthenticated(true);
        setCurrentUser(getAccessTokenPayload());
      } catch {
        setAccessToken(null);
        setIsAuthenticated(false);
        setCurrentUser(null);
      } finally {
        setAuthReady(true);
        loading.current = false;
      }
    };

    initAuth();
  }, [setIsAuthenticated, setCurrentUser]);

  if (!authReady) return <div>Loading...</div>;

  return <RouterProvider router={router} />;
}

export default AppBoot;
