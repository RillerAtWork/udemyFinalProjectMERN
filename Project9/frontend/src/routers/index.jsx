import { createBrowserRouter } from "react-router";
import Layout from "../components/Layout";
import HomeComponent from "../pages/Home";
import RegisterComponent from "../pages/Register";
import LoginComponent from "../pages/Login";
import ProfileComponent from "../pages/Profile";
import CourseComponent from "../pages/course/Course";
import PostCourseComponent from "../pages/course/CreateCourse";
import EditCoursePage from "../pages/course/EditCoursePage";
import EnrollCourseComponent from "../pages/course/EnrollCourse";
import Page404 from "../pages/Page404";

export const router = createBrowserRouter([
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
        path: "/enroll",
        element: <EnrollCourseComponent />,
      },
      {
        path: "*",
        element: <Page404 />,
      },
    ],
  },
]);
