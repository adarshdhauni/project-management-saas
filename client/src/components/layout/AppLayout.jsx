import { Outlet } from "react-router-dom";

import RouteMetadata from "@/components/seo/RouteMetadata";
import RouteRobots from "@/components/seo/RouteRobots";
import ScrollToTop from "@/routes/ScrollToTop";

export const AppLayout = () => {
  return (
    <>
      <RouteRobots />
      <RouteMetadata />
      <ScrollToTop />
      <Outlet />
    </>
  );
};
