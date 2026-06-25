import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.takealot.com" },
      { protocol: "https", hostname: "**.makro.co.za" },
      { protocol: "https", hostname: "**.amazon.co.za" },
      { protocol: "https", hostname: "**.amazon.com" },
      { protocol: "https", hostname: "**.woolworths.co.za" },
      { protocol: "https", hostname: "**.loot.co.za" },
      { protocol: "https", hostname: "**.incconnection.co.za" },
      { protocol: "https", hostname: "**.game.co.za" },
      { protocol: "https", hostname: "**.bobshop.co.za" },
      { protocol: "https", hostname: "**.evetech.co.za" },
    ],
  },
};

export default nextConfig;
