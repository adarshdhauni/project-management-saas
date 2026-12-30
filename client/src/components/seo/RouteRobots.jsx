import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const RouteRobots = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    let content = "noindex, follow";

    if (pathname === "/") {
      content = "index, follow";
    } else if (
      pathname === "/dashboard" ||
      pathname.startsWith("/dashboard/")
    ) {
      content = "noindex, nofollow";
    } else if (pathname === "/auth" || pathname.startsWith("/auth/")) {
      content = "noindex, follow";
    }

    let robotsMeta = document.querySelector('meta[name="robots"]');

    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.name = "robots";
      document.head.appendChild(robotsMeta);
    }

    robotsMeta.content = content;
  }, [pathname]);

  return null;
};

export default RouteRobots;
