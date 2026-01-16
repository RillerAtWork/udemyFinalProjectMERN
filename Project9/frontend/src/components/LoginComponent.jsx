import { useState, useRef } from "react";
import { useAuth } from "../services/authContext.jsx";
import { useNavigate } from "react-router";
import { AuthService } from "../services/auth.service.js";
import { getAccessTokenPayload } from "../services/authStore.js";

const LoginComponent = () => {
  const navigate = useNavigate();
  const submitRef = useRef(false);
  const { setIsAuthenticated, setCurrentUser } = useAuth();
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [message, setMessage] = useState("");
  const handleLogin = async () => {
    if (submitRef.current) return;
    try {
      submitRef.current = true;
      await AuthService.login(userEmail, userPassword);
      window.alert("登入成功");
      setIsAuthenticated(true);
      setCurrentUser(getAccessTokenPayload());
      navigate("/profile", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message ?? "登入失敗，請稍後再試";
      setMessage(msg);
    } finally {
      submitRef.current = false;
    }
  };
  return (
    <>
      <div style={{ padding: "3rem" }} className="col-md-12">
        <div>
          {message && <div className="alert alert-danger">{message}</div>}
          <div className="form-group">
            <label htmlFor="username">電子信箱：</label>
            <input
              onChange={(e) => setUserEmail(e.target.value)}
              type="text"
              className="form-control"
              name="email"
            />
          </div>
          <br />
          <div className="form-group">
            <label htmlFor="password">密碼：</label>
            <input
              onChange={(e) => setUserPassword(e.target.value)}
              type="password"
              className="form-control"
              name="password"
            />
          </div>
          <br />
          <div className="form-group">
            <button
              onClick={handleLogin}
              disabled={submitRef.current}
              className="btn btn-primary btn-block"
            >
              <span>登入系統</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginComponent;
