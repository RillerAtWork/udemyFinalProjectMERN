import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { CourseService } from "../../apis/course.api.js";
import { useAuth } from "../../contexts/authContext.js";
import { useForceLogout } from "../../hooks/useForceLogout.js";

function EnrollCourseComponent() {
  const { isAuthenticated, currentUser } = useAuth();
  const forceLogout = useForceLogout();
  const clickSearchRef = useRef(false);
  const clickEnrollRef = useRef(false);
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [courseData, setCourseData] = useState([]);

  const handleSearch = async () => {
    let cancelled = false;
    (async () => {
      try {
        if (clickSearchRef.current) return;
        clickSearchRef.current = true;
        const res = await CourseService.searchCourseByName(searchInput);
        if (!cancelled) setSearchResult(res);
      } catch (err) {
        if (err.forceLogout) await forceLogout();
        console.log(err);
      } finally {
        clickSearchRef.current = false;
      }
    })();
    return () => (cancelled = true);
  };
  const handleEnroll = async (courseId) => {
    if (clickEnrollRef.current) return;
    clickEnrollRef.current = true;
    try {
      await CourseService.enrollCourse(courseId);
      window.alert("課程註冊成功。重新導向到課程頁面。");
      navigate("/course", { replace: true });
    } catch (err) {
      if (err.forceLogout) await forceLogout();
      console.log(err);
    } finally {
      clickEnrollRef.current = false;
    }
  };

  useEffect(() => {
    let cancelled = false;
    const initCourseData = async () => {
      if (!currentUser) return;

      try {
        const res = await CourseService.getCourseAvailable(currentUser.sub);
        if (!cancelled) setCourseData(res);
      } catch (err) {
        if (err.forceLogout) await forceLogout();
        console.log(err);
      }
    };

    initCourseData();
    return () => (cancelled = true);
  }, [currentUser, forceLogout]);

  if (!isAuthenticated || !currentUser)
    return (
      <>
        <div>
          <p>您必須先登入才能參與課程。</p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => {
              navigate("/login", { replace: true });
            }}
          >
            回到登入頁面
          </button>
        </div>
      </>
    );

  return (
    <>
      <div style={{ padding: "3rem" }}>
        <div className="search input-group mb-3">
          <input
            onChange={(e) => {
              setSearchInput(e.target.value);
            }}
            type="text"
            className="form-control"
          />
          <button onClick={handleSearch} className="btn btn-primary">
            Search
          </button>
        </div>
        {searchResult && searchResult.length > 0 && (
          <div>
            <p>搜尋結果：</p>
            {searchResult.map((course) => (
              <div key={course._id} className="card" style={{ width: "18rem" }}>
                <div className="card-body">
                  <h5 className="card-title">課程名稱：{course.title}</h5>
                  <p className="card-text">{course.description}</p>
                  <p>價格: {course.price}</p>
                  <p>目前的學生人數: {course.students.length}</p>
                  <a
                    href="#"
                    onClick={() => handleEnroll(course._id)}
                    className="card-text btn btn-primary"
                    id={course._id}
                  >
                    註冊課程
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {courseData.length > 0 && (
          <div style={{ marginTop: "1.5rem" }}>
            <h3>我能參與的課程：</h3>
          </div>
        )}
        {courseData.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {courseData.map((course) => {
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
                      className="btn btn-success"
                      onClick={() => {
                        handleEnroll(course._id);
                      }}
                    >
                      註冊課程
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

export default EnrollCourseComponent;
