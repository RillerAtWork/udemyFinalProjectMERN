import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../services/authContext.jsx";
import { getAccessTokenPayload } from "../services/authStore.js";
import { CourseService } from "../services/course.service.js";

const CreateCourseComponent = () => {
  const navigate = useNavigate();
  const submitRef = useRef(false);
  const { isAuthenticated } = useAuth();
  const currentUser = getAccessTokenPayload();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [message, setMessage] = useState("");

  const handleTakeToLogin = () => {
    navigate("/login", { replace: true });
  };
  const postCourse = async () => {
    if (submitRef.current) return;
    try {
      submitRef.current = true;
      await CourseService.createCourse(title, description, price);
      window.alert("新課程已創建成功");
      submitRef.current = false;
      navigate("/course", { replace: true });
    } catch (err) {
      console.log(err.response);
      submitRef.current = false;
      setMessage(err.response.data);
    }
  };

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
    <>
      <div style={{ padding: "3rem" }}>
        {!currentUser && (
          <div>
            <p>在發布新課程之前，您必須先登錄。</p>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleTakeToLogin}
            >
              帶我進入登錄頁面。
            </button>
          </div>
        )}
        {currentUser && currentUser.role !== "instructor" && (
          <div>
            <p>只有講師可以發布新課程。</p>
          </div>
        )}
        {currentUser && currentUser.role == "instructor" && (
          <div className="form-group">
            <label htmlFor="exampleforTitle">課程標題：</label>
            <input
              name="title"
              type="text"
              className="form-control"
              id="exampleforTitle"
              onChange={(e) => setTitle(e.target.value)}
            />
            <br />
            <label htmlFor="exampleforContent">內容：</label>
            <textarea
              className="form-control"
              id="exampleforContent"
              aria-describedby="emailHelp"
              name="content"
              onChange={(e) => setDescription(e.target.value)}
            />
            <br />
            <label htmlFor="exampleforPrice">價格：</label>
            <input
              name="price"
              type="number"
              className="form-control"
              id="exampleforPrice"
              onChange={(e) => setPrice(e.target.value)}
            />
            <br />
            <button className="btn btn-primary" onClick={postCourse}>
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
};

export default CreateCourseComponent;
