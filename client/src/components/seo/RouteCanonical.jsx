import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const BASE_URL = "https://project-management-saas-three.vercel.app";

const RouteCanonical = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    let canonicalLink = document.querySelector('link[rel="canonical"]');

    if (pathname === "/") {
      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.rel = "canonical";
        document.head.appendChild(canonicalLink);
      }

      canonicalLink.href = `${BASE_URL}/`;
    } else {
      canonicalLink?.remove();
    }
  }, [pathname]);

  return null;
};

export default RouteCanonical;
