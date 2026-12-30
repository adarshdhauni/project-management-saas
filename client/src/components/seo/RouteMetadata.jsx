import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { getRouteMetadata } from "@/constants/seo.constants";

const RouteMetadata = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = getRouteMetadata(pathname);

    document.title = metadata.title;

    let descriptionMeta = document.querySelector('meta[name="description"]');

    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.name = "description";
      document.head.appendChild(descriptionMeta);
    }

    descriptionMeta.content = metadata.description;
  }, [pathname]);

  return null;
};

export default RouteMetadata;
