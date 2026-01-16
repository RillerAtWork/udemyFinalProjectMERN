import { createBrowserRouter, RouterProvider } from "react-router";
import { useState, useEffect, useRef } from "react";
import { AuthService } from "./services/auth.service";
import {
  setAccessToken,
  getAccessTokenPayload,
} from "./services/authStore.mjs";
import { AuthContext } from "./services/auth-context";
import Layout from "./components/Layout";
import HomeComponent from "./components/home-component";
import RegisterComponent from "./components/register-component";
import LoginComponent from "./components/login-component";
import ProfileComponent from "./components/profile-component";
import CourseComponent from "./components/course-component";
import Page404 from "./pages/Page404";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <HomeComponent />,
      },
      {
        path: "/register",
        element: <RegisterComponent />,
      },
      {
        path: "/login",
        element: <LoginComponent />,
      },
      {
        path: "/profile",
        element: <ProfileComponent />,
      },
      {
        path: "/course",
        element: <CourseComponent />,
      },
      {
        path: "*",
        element: <Page404 />,
      },
    ],
  },
]);

function App() {
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const loading = useRef(false);
  useEffect(() => {
    if (loading.current) return;
    loading.current = true;
    const initAuth = async () => {
      try {
        await AuthService.refresh();
        setIsAuthenticated(true);
        setCurrentUser(getAccessTokenPayload());
      } catch {
        setAccessToken(null);
        setCurrentUser(null);
        setIsAuthenticated(false);
      } finally {
        setAuthReady(true);
      }
      loading.current = false;
    };

    initAuth();
  }, []);
  if (authReady)
    return (
      <AuthContext.Provider
        value={{
          isAuthenticated,
          setIsAuthenticated,
          currentUser,
          setCurrentUser,
        }}
      >
        <RouterProvider router={router} />
      </AuthContext.Provider>
    );
  return <div>Loading...</div>;
}

export default App;
