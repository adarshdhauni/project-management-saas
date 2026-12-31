import { Outlet } from "react-router-dom";

import RouteCanonical from "@/components/seo/RouteCanonical";
import RouteMetadata from "@/components/seo/RouteMetadata";
import RouteRobots from "@/components/seo/RouteRobots";
import RouteStructuredData from "@/components/seo/RouteStructuredData";
import ScrollToTop from "@/routes/ScrollToTop";

export const AppLayout = () => {
  return (
    <>
      <RouteRobots />
      <RouteCanonical />
      <RouteMetadata />
      <RouteStructuredData />
      <ScrollToTop />
      <Outlet />
    </>
  );
};
