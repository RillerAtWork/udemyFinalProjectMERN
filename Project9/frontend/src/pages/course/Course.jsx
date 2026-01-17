import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { CourseService } from "../../apis/course.api.js";
import { useAuth } from "../../contexts/authContext.js";
import { useForceLogout } from "../../hooks/useForceLogout.js";

function CourseComponent() {
  const { isAuthenticated, currentUser } = useAuth();
  const forceLogout = useForceLogout();
  const clickRef = useRef(false);
  const clickDropRef = useRef(false);
  const navigate = useNavigate();
  const handleTakeToLogin = () => {
    navigate("/login", { replace: true });
  };
  const handleEditCourse = async (course) => {
    navigate(`/course/edit/${course._id}`, { state: { course } });
  };

  const handleDrop = async (courseId) => {
    if (clickDropRef.current) return;
    const msg = "確定要退選這門課程嗎？";
    const confirmDelete = window.confirm(msg);
    if (!confirmDelete) {
      clickRef.current = false;
      return;
    }

    try {
      clickDropRef.current = true;
      await CourseService.dropCourse(courseId);
      window.alert("課程退選成功。");
      setCourseData((prev) => ({
        ...prev,
        myCourses: prev.myCourses.map((course) => {
          if (course._id === courseId) {
            return {
              ...course,
              students: course.students.filter((id) => id !== currentUser.sub),
            };
          }
          return course;
        }),
        myEnrolledCourses: prev.myEnrolledCourses.filter(
          (course) => course._id !== courseId,
        ),
      }));
    } catch (err) {
      console.log(err);
      if (err.forceLogout) await forceLogout();
    } finally {
      clickDropRef.current = false;
    }
  };
  const handleDeleteCourse = async (courseId) => {
    if (clickRef.current) return;

    const msg = "確定要刪除這門課程嗎？";
    const confirmDelete = window.confirm(msg);
    if (!confirmDelete) {
      clickRef.current = false;
      return;
    }

    try {
      clickRef.current = true;
      await CourseService.deleteCourse(courseId);
      setCourseData((prev) => ({
        ...prev,
        myCourses: prev.myCourses.filter((course) => course._id !== courseId),
        myEnrolledCourses: prev.myEnrolledCourses.filter(
          (course) => course._id !== courseId,
        ),
      }));
    } catch (err) {
      console.log(err);
      if (err.forceLogout) await forceLogout();
      window.alert("刪除失敗，請稍後再試");
    } finally {
      clickRef.current = false;
    }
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
        console.log(err);
        if (err.forceLogout) await forceLogout();
      }
    };

    initCourseData();
    return () => (cancelled = true);
  }, [currentUser, forceLogout]);

  if (!isAuthenticated || !currentUser)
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
    <>
      <div style={{ padding: "3rem" }}>
        {currentUser.role == "instructor" && (
          <div>
            <h1>歡迎來到講師的課程頁面。</h1>
          </div>
        )}
        {currentUser.role == "student" && (
          <div>
            <h1>歡迎來到學生的課程頁面。</h1>
          </div>
        )}
        {currentUser.role == "instructor" &&
          courseData.myCourses.length > 0 && (
            <div>
              <h3>我開設的課程：</h3>
            </div>
          )}
        {currentUser.role == "instructor" &&
          courseData.myCourses.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap" }}>
              {courseData.myCourses.map((course) => {
                return (
                  <div
                    key={course._id}
                    className="card"
                    style={{ width: "18rem", margin: "1rem" }}
                  >
                    <div className="card-body">
                      <h5 className="card-title">課程名稱:{course.title}</h5>
                      <p
                        style={{ margin: "0.5rem 0rem" }}
                        className="card-text"
                      >
                        {course.description}
                      </p>
                      <p style={{ margin: "0.5rem 0rem" }}>
                        學生人數: {course.students.length}
                      </p>
                      <p style={{ margin: "0.5rem 0rem" }}>
                        課程價格: {course.price}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-around",
                          padding: "1rem 0 0 0",
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => {
                            handleEditCourse(course);
                          }}
                        >
                          修改課程
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            handleDeleteCourse(course._id, "own");
                          }}
                        >
                          刪除課程
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        {courseData.myEnrolledCourses.length > 0 && (
          <div>
            <h3>我參與的課程：</h3>
          </div>
        )}
        {courseData.myEnrolledCourses.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {courseData.myEnrolledCourses.map((course) => {
              return (
                <div
                  key={course._id}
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
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => {
                        handleDrop(course._id);
                      }}
                    >
                      退選課程
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default CourseComponent;
