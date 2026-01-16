import { useState } from "react";
import { useAuth } from "../services/auth-context";
import { useNavigate } from "react-router";
import { AuthService } from "../services/auth.service";
import { getAccessTokenPayload } from "../services/authStore.mjs";

const LoginComponent = () => {
  const navigate = useNavigate();
  const { setIsAuthenticated, setCurrentUser } = useAuth();
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [message, setMessage] = useState("");
  const handleLogin = async () => {
    try {
      await AuthService.login(userEmail, userPassword);
      alert("登入成功");
      setIsAuthenticated(true);
      setCurrentUser(getAccessTokenPayload());
      navigate("/profile", { replace: true });
    } catch (err) {
      console.log(err);
      console.log(err);
      const msg = err.response?.data?.message || "登入失敗，請稍後再試";
      setMessage(msg);
    }
  };
  return (
    <div style={{ padding: "3rem" }} className="col-md-12">
      <div>
        {message && <div className="alert alert-danger">{message}</div>}
        <div className="form-group">
          <label htmlFor="username">電子信箱：</label>
          <input
            onChange={(e) => setUserEmail(() => e.target.value)}
            type="text"
            className="form-control"
            name="email"
          />
        </div>
        <br />
        <div className="form-group">
          <label htmlFor="password">密碼：</label>
          <input
            onChange={(e) => setUserPassword(() => e.target.value)}
            type="password"
            className="form-control"
            name="password"
          />
        </div>
        <br />
        <div className="form-group">
          <button onClick={handleLogin} className="btn btn-primary btn-block">
            <span>登入系統</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginComponent;
