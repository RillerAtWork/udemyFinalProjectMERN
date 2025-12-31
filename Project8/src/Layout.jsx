import { Outlet, Link } from "react-router";
import Footer from "./components/Footer";

function Layout() {
  return (
    <>
      <nav>
        <ul>
          <li>
            <Link to="/">首頁</Link>
          </li>
          <li>
            <Link to="/about">關於這個網站</Link>
          </li>
        </ul>
      </nav>
      <Outlet />
      <Footer />
    </>
  );
}

export default Layout;
