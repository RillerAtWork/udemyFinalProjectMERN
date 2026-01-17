import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router";
import { useAuth } from "../../contexts/authContext.js";
import { useForceLogout } from "../../hooks/useForceLogout.js";
import { getAccessTokenPayload } from "../../stores/authStore.js";
import { CourseService } from "../../apis/course.api.js";

function EditCoursePage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { courseId } = useParams();
  const { isAuthenticated } = useAuth();
  const forceLogout = useForceLogout();
  const currentUser = getAccessTokenPayload();

  const submitRef = useRef(false);
  const [course, setCourse] = useState(state?.course ?? null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (state?.course) return;
      try {
        const res = await CourseService.getCourseById(courseId);
        if (!cancelled) setCourse(res);
      } catch (err) {
        if (!cancelled) {
          console.log(err);
          if (err.forceLogout) await forceLogout();
        }
      }
    })();
    return () => (cancelled = true);
  }, [courseId, state, forceLogout]);

  const submitCourse = async () => {
    if (submitRef.current) return;
    try {
      submitRef.current = true;
      await CourseService.editCourse(
        courseId,
        title ? title : course.title,
        description ? description : course.description,
        price ? price : course.price,
      );
      window.alert("新課程已更新成功");
      navigate("/course", { replace: true });
    } catch (err) {
      console.log(err);
      if (err.forceLogout) await forceLogout();
      setMessage(err.response?.data?.message ?? "發生未知錯誤");
    } finally {
      submitRef.current = false;
    }
  };

  if (!isAuthenticated || !currentUser)
    return (
      <>
        <div>
          <p>您必須先登入才能看到課程。</p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate("/login", { replace: true })}
          >
            回到登入頁面
          </button>
        </div>
      </>
    );
  if (!course) return <div>Loading...</div>;
  return (
    <>
      <div style={{ padding: "3rem" }}>
        {currentUser.role !== "instructor" && (
          <div>
            <p>只有講師可以修改課程。</p>
          </div>
        )}
        {currentUser.role == "instructor" && (
          <div className="form-group">
            <label htmlFor="exampleforTitle">課程標題：</label>
            <input
              name="title"
              type="text"
              className="form-control"
              id="exampleforTitle"
              placeholder={course.title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <br />
            <label htmlFor="exampleforContent">內容：</label>
            <textarea
              className="form-control"
              id="exampleforContent"
              aria-describedby="emailHelp"
              name="content"
              placeholder={course.description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <br />
            <label htmlFor="exampleforPrice">價格：</label>
            <input
              name="price"
              type="number"
              className="form-control"
              id="exampleforPrice"
              placeholder={course.price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <br />
            <button
              className="btn btn-primary"
              disabled={submitRef.current}
              onClick={submitCourse}
            >
              交出表單
            </button>
            <br />
            <br />
            {message && (
              <div className="alert alert-warning" role="alert">
                {message}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default EditCoursePage;
