import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { AuthService } from "../services/auth.service.js";
const RegisterComponent = () => {
  const navigate = useNavigate();
  const submitRef = useRef(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userRole, setUserRole] = useState("");
  const [message, setMessage] = useState("");
  const handleRegister = async () => {
    if (submitRef.current) return;
    submitRef.current = true;
    try {
      await AuthService.register(userName, userEmail, userPassword, userRole);
      window.alert("註冊成功，導向登入頁面");
      submitRef.current = false;
      navigate("/login");
    } catch (err) {
      console.log(err.response.data);
      setMessage(err.response.data.message);
      submitRef.current = false;
    }
  };
  return (
    <>
      <div style={{ padding: "3rem" }} className="col-md-12">
        <div>
          {message && <div className="alert alert-danger">{message}</div>}
          <div>
            <label htmlFor="username">用戶名稱:</label>
            <input
              onChange={(e) => setUserName(() => e.target.value)}
              type="text"
              className="form-control"
              name="username"
            />
          </div>
          <br />
          <div className="form-group">
            <label htmlFor="email">電子信箱：</label>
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
              placeholder="長度至少超過6個英文或數字"
            />
          </div>
          <br />
          <div className="form-group">
            <label htmlFor="password">身份：</label>
            <input
              onChange={(e) => setUserRole(() => e.target.value)}
              type="text"
              className="form-control"
              placeholder="只能填入student或是instructor這兩個選項其一"
              name="role"
            />
          </div>
          <br />
          <button onClick={handleRegister} className="btn btn-primary">
            <span>註冊會員</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default RegisterComponent;
