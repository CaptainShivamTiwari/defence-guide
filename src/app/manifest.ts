import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Indian Defence Career Navigator",
    short_name: "DefenceGuide",
    description:
      "Independent, source-cited guidance and deterministic eligibility checks for Indian Defence entries.",
    start_url: "/nda",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f172a",
  };
}