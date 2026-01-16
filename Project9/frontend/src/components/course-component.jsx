import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { CourseService } from "../services/course.service";
import { useForceLogout } from "../hooks/forceLogout.mjs";
import { useAuth } from "../services/auth-context";

const CourseComponent = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const forceLogout = useForceLogout();
  const navigate = useNavigate();
  const handleTakeToLogin = () => {
    navigate("/login", { replace: true });
  };
  const [courseData, setCourseData] = useState({
    myCourses: [],
    myEnrolledCourses: [],
  });
  useEffect(() => {
    let cancelled = false;
    const initCourseData = async () => {
      if (!currentUser) return;

      try {
        const res = await CourseService.getCoursesByUser();
        if (!cancelled) setCourseData(res);
      } catch (err) {
        if (err.forceLogout) {
          await forceLogout();
        }
      }
    };

    initCourseData();
    return () => (cancelled = true);
  }, [currentUser, forceLogout]);

  if (!isAuthenticated)
    return (
      <>
        <div>
          <p>您必須先登入才能看到課程。</p>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleTakeToLogin}
          >
            回到登入頁面
          </button>
        </div>
      </>
    );

  return (
    <div style={{ padding: "3rem" }}>
      {isAuthenticated && currentUser.role == "instructor" && (
        <div>
          <h1>歡迎來到講師的課程頁面。</h1>
        </div>
      )}
      {isAuthenticated && currentUser.role == "student" && (
        <div>
          <h1>歡迎來到學生的課程頁面。</h1>
        </div>
      )}
      {isAuthenticated &&
        currentUser.role == "instructor" &&
        courseData.myCourses &&
        courseData?.myCourses?.length !== 0 && (
          <div>
            <h3>我開設的課程：</h3>
          </div>
        )}
      {isAuthenticated &&
        currentUser.role == "instructor" &&
        courseData.myCourses &&
        courseData.myCourses.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {courseData.myCourses.map((course, index) => {
              return (
                <div
                  key={index}
                  className="card"
                  style={{ width: "18rem", margin: "1rem" }}
                >
                  <div className="card-body">
                    <h5 className="card-title">課程名稱:{course.title}</h5>
                    <p style={{ margin: "0.5rem 0rem" }} className="card-text">
                      {course.description}
                    </p>
                    <p style={{ margin: "0.5rem 0rem" }}>
                      學生人數: {course.students.length}
                    </p>
                    <p style={{ margin: "0.5rem 0rem" }}>
                      課程價格: {course.price}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      {isAuthenticated &&
        courseData.myEnrolledCourses &&
        courseData.myEnrolledCourses.length > 0 && (
          <div>
            <h1>我參與的課程：</h1>
          </div>
        )}
      {isAuthenticated &&
        courseData.myEnrolledCourses &&
        courseData.myEnrolledCourses.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {courseData.myEnrolledCourses.map((course, index) => {
              return (
                <div
                  key={index}
                  className="card"
                  style={{ width: "18rem", margin: "1rem" }}
                >
                  <div className="card-body">
                    <h5 className="card-title">課程名稱:{course.title}</h5>
                    <p style={{ margin: "0.5rem 0rem" }} className="card-text">
                      {course.description}
                    </p>
                    <p style={{ margin: "0.5rem 0rem" }}>
                      學生人數: {course.students.length}
                    </p>
                    <p style={{ margin: "0.5rem 0rem" }}>
                      課程價格: {course.price}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
};

export default CourseComponent;
