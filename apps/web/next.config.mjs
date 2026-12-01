const coreApiUrl = process.env.CORE_API_URL || "http://127.0.0.1:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Leave /core and /ws responses to the upstream API, including its own CSP.
  async headers() {
    return [{
      source: "/((?!core/|ws/|core$|ws$).*)",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://web.telegram.org" },
        { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(self), usb=()" },
        // Observe resource policy violations first; do not break existing Next/Telegram flows.
        { key: "Content-Security-Policy-Report-Only", value: "default-src 'self'; script-src 'self' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; frame-src 'self' https:; object-src 'none'; base-uri 'self'" },
      ],
    }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 7,
    deviceSizes: [360, 390, 430, 640, 750, 828, 1080, 1200, 1440, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  async rewrites() {
    return [
      {
        source: "/core/:path*",
        destination: `${coreApiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
