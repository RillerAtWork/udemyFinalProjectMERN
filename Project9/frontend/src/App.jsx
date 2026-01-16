import { createBrowserRouter, RouterProvider } from "react-router";
import { useState, useEffect, useRef } from "react";
import { AuthService } from "./services/auth.service";
import { setAccessToken, getAccessTokenPayload } from "./services/authStore.js";
import { AuthContext } from "./services/authContext";
import Layout from "./components/Layout";
import HomeComponent from "./components/HomeComponent";
import RegisterComponent from "./components/RegisterComponent";
import LoginComponent from "./components/LoginComponent";
import ProfileComponent from "./components/ProfileComponent";
import CourseComponent from "./components/CourseComponent";
import PostCourseComponent from "./components/CreateCourseComponent";
import EditCoursePage from "./components/EditCoursePage";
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
        path: "/postcourse",
        element: <PostCourseComponent />,
      },
      {
        path: "/course/edit/:courseId",
        element: <EditCoursePage />,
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
