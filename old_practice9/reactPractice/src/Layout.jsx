import { Outlet, Link } from "react-router";

function Layout() {
  return (
    <>
      <nav>
        <ul>
          <li>
            <Link to="/">首頁</Link>
          </li>
        </ul>
        <li>
          <Link to="/about">關於這個網站</Link>
        </li>
      </nav>
      <Outlet />
    </>
  );
}

export default Layout;
