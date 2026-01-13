import { useState } from "react";
import { useNavigate } from "react-router";
import { AuthService } from "../services/auth.service";
const RegisterComponent = () => {
  const navigate = useNavigate();
  let [userName, setUserName] = useState("");
  let [userEmail, setUserEmail] = useState("");
  let [userPassword, setUserPassword] = useState("");
  let [userRole, setUserRole] = useState("");
  let [message, setMessage] = useState("");
  const handleChangeUsername = (e) => setUserName(() => e.target.value);
  const handleChangeEmail = (e) => setUserEmail(() => e.target.value);
  const handleChangePassword = (e) => setUserPassword(() => e.target.value);
  const handleChnageRole = (e) => setUserRole(() => e.target.value);
  const handleRegister = () => {
    AuthService.register(userName, userEmail, userPassword, userRole)
      .then(() => {
        window.alert("註冊成功，導向登入頁面");
        navigate("/login");
      })
      .catch((err) => {
        console.log(err.response.data);
        setMessage(() => err.response.data.message);
      });
  };
  return (
    <div style={{ padding: "3rem" }} className="col-md-12">
      <div>
        {message && <div className="alert alert-danger">{message}</div>}
        <div>
          <label htmlFor="username">用戶名稱:</label>
          <input
            onChange={handleChangeUsername}
            type="text"
            className="form-control"
            name="username"
          />
        </div>
        <br />
        <div className="form-group">
          <label htmlFor="email">電子信箱：</label>
          <input
            onChange={handleChangeEmail}
            type="text"
            className="form-control"
            name="email"
          />
        </div>
        <br />
        <div className="form-group">
          <label htmlFor="password">密碼：</label>
          <input
            onChange={handleChangePassword}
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
            onChange={handleChnageRole}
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
  );
};

export default RegisterComponent;
