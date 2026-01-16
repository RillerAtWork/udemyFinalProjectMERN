import { Outlet } from "react-router";
import Nav from "./NavComponent";

const Layout = () => {
  return (
    <>
      <Nav />
      <Outlet />
    </>
  );
};

export default Layout;
