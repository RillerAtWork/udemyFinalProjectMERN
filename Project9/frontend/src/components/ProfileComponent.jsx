import { useAuth } from "../services/authContext";
import { useNavigate } from "react-router";
import { getAccessTokenPayload } from "../services/authStore.js";

const ProfileComponent = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const currentUser = getAccessTokenPayload();
  const handleTakeToLogin = () => {
    navigate("/login", { replace: true });
  };
  if (!isAuthenticated || !currentUser)
    return (
      <>
        <div>
          <p>在獲取您的個人資料之前，您必須先登錄。</p>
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
        <div>
          <h2>以下是您的個人檔案：</h2>

          <table className="table">
            <tbody>
              <tr>
                <td>
                  <strong>姓名：{currentUser.name}</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>您的用戶ID: {currentUser.sub}</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>您註冊的電子信箱: {currentUser.email}</strong>
                </td>
              </tr>
              <tr>
                <td>
                  <strong>身份: {currentUser.role}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default ProfileComponent;
