import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "linkmural",
    short_name: "linkmural",
    description: "Todos os seus links, num mural só.",
    start_url: "/app",
    display: "standalone",
    background_color: "#F7F7F8",
    theme_color: "#F7F7F8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
