import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ddxuxndirhdtpeoyudfj.supabase.co",
        pathname: "/storage/v1/object/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Old category links keep working
  async redirects() {
    const moved = {
      electronics: "gadgets", photography: "gadgets", books: "textbooks", fashion: "uniforms",
      "home-furniture": "desk-room", "art-hobbies": "art-lab", collectibles: "games", "kitchen-everyday": "bags-bottles",
    };
    return Object.entries(moved).map(([from, to]) => ({
      source: `/categories/${from}`,
      destination: `/categories/${to}`,
      permanent: true,
    }));
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
  },
};

export default nextConfig;
