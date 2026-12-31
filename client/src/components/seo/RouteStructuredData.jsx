import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const BASE_URL = "https://project-management-saas-three.vercel.app";

const RouteStructuredData = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const SCRIPT_ID = "route-structured-data";

    document.getElementById(SCRIPT_ID)?.remove();

    if (pathname !== "/") return;

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Taskflow",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "Taskflow is a web-based project management application for organizing workspaces, managing projects and tasks, and collaborating with teams.",
      url: `${BASE_URL}/`,
      isAccessibleForFree: true,
    };

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(structuredData);

    document.head.appendChild(script);

    return () => {
      document.getElementById(SCRIPT_ID)?.remove();
    };
  }, [pathname]);

  return null;
};

export default RouteStructuredData;
