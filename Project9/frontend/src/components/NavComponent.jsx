import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { AuthService } from "../services/auth.service.js";
import { useAuth } from "../services/authContext.jsx";
import { getAccessTokenPayload } from "../services/authStore.js";
const NavComponent = () => {
  const navigate = useNavigate();
  const clickRef = useRef(false);
  const [message, setMessage] = useState("");
  const payload = getAccessTokenPayload();
  const { isAuthenticated, setIsAuthenticated, setCurrentUser } = useAuth();
  const handleLogout = async () => {
    if (clickRef.current) return;
    try {
      clickRef.current = true;
      await AuthService.logout();
      setIsAuthenticated(false);
      setCurrentUser(null);
      navigate("login", { replace: true });
    } catch (err) {
      console.log(err);
      const msg = err.response?.data?.message ?? "登出失敗，請稍後再試";
      setMessage(msg);
    } finally {
      clickRef.current = false;
    }
  };
  return (
    <>
      <div>
        <nav>
          {message && <div className="alert alert-danger">{message}</div>}
          <nav className="navbar navbar-expand-lg navbar-light bg-light">
            <div className="container-fluid">
              <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#navbarNav"
                aria-controls="navbarNav"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span className="navbar-toggler-icon"></span>
              </button>

              <div className="collapse navbar-collapse" id="navbarNav">
                <ul className="navbar-nav">
                  <li className="nav-item">
                    <Link className="nav-link active" to="/">
                      首頁
                    </Link>
                  </li>

                  {!isAuthenticated && (
                    <li className="nav-item">
                      <Link className="nav-link" to="/register">
                        註冊會員
                      </Link>
                    </li>
                  )}

                  {!isAuthenticated && (
                    <li className="nav-item">
                      <Link className="nav-link" to="/login">
                        會員登入
                      </Link>
                    </li>
                  )}

                  {isAuthenticated && (
                    <li className="nav-item">
                      <Link
                        onClick={handleLogout}
                        className="nav-link"
                        to="/login"
                      >
                        登出
                      </Link>
                    </li>
                  )}

                  {isAuthenticated && (
                    <li className="nav-item">
                      <Link className="nav-link" to="/profile">
                        個人頁面
                      </Link>
                    </li>
                  )}

                  {isAuthenticated && (
                    <li className="nav-item">
                      <Link className="nav-link" to="/course">
                        課程頁面
                      </Link>
                    </li>
                  )}

                  {isAuthenticated && payload?.role === "instructor" && (
                    <li className="nav-item">
                      <Link className="nav-link" to="/postCourse">
                        新增課程
                      </Link>
                    </li>
                  )}

                  {isAuthenticated && payload?.role === "student" && (
                    <li className="nav-item">
                      <Link className="nav-link" to="/enroll">
                        註冊課程
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </nav>
        </nav>
      </div>
    </>
  );
};

export default NavComponent;
