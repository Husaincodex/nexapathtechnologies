/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    serverComponentsExternalPackages: ["@netlify/blobs"],
  },
  async redirects() {
    return [
      {
        source: '/crm',
        destination: 'https://rgs-lead-management-system.vercel.app/dashboard',
        permanent: false,
      },
      {
        source: '/crm/:path*',
        destination: 'https://rgs-lead-management-system.vercel.app/dashboard',
        permanent: false,
      },
    ]
  },
}

export default nextConfig
