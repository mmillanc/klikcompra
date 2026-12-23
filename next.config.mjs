let storagePattern = null;
try {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (url.protocol === "https:" && !url.username && !url.password) {
    storagePattern = { protocol: "https", hostname: url.hostname, port: url.port, pathname: "/storage/v1/object/public/catalog-images/**" };
  }
} catch {
  // Supabase is optional until the administrator is configured.
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      ...(storagePattern ? [storagePattern] : []),
    ],
  },
};

export default nextConfig;
