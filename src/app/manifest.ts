import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — Private Luxury Hangar at Deer Valley Airport`,
    short_name: "ElevateatDVT",
    description:
      "Private luxury hangar membership, priority runway access, and on-site Jet-A fueling at Phoenix Deer Valley Airport (KDVT).",
    start_url: "/",
    display: "standalone",
    background_color: "#080807",
    theme_color: "#080807",
    icons: [
      {
        src: "/assets/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/assets/favicon-32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/assets/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
