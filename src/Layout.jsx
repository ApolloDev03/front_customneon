import React from "react";
import Header2 from "./common/header2";
import Footer from "./common/footer";
import { Outlet } from "react-router-dom";
import ScrollToTop from "./common/scrollToTop";

function Layout() {
  return (
    <>
      <ScrollToTop />
      {/* <Header /> */}
      <Header2 />
      <Outlet />
      <Footer />
    </>
  );
}

export default Layout;
