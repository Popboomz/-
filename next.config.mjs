/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true, // Required for static export
  },
  // Ensure we ignore the preview-only files during build
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;