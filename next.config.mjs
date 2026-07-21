/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  async headers() {
    const ancestors =
      process.env.ALLOWED_FRAME_ANCESTORS?.trim() ||
      "https://growmedica.sk https://*.growmedica.sk https://growmedicanextjs.vercel.app http://localhost:5555 http://127.0.0.1:5555"

    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: `frame-ancestors 'self' ${ancestors}`,
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}

export default nextConfig
