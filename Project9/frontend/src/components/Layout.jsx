import { Outlet } from "react-router";
import Nav from "./nav-component";

const Layout = () => {
  return (
    <>
      <Nav />
      <Outlet />
    </>
  );
};

export default Layout;
