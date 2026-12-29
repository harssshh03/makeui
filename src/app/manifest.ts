import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MakeUI",
    short_name: "MakeUI",
    description:
      "React components with weight and spring.",
    start_url: "/",
    display: "standalone",
    background_color: "#ececee",
    theme_color: "#6c70f1",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
