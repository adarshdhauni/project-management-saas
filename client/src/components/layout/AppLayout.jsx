import { Outlet } from "react-router-dom";

import RouteRobots from "@/components/seo/RouteRobots";
import ScrollToTop from "@/routes/ScrollToTop";

export const AppLayout = () => {
  return (
    <>
      <RouteRobots />
      <ScrollToTop />
      <Outlet />
    </>
  );
};
