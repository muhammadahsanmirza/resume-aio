/** @type {import('next').NextConfig} */
const nextConfig = {
  // Let Node.js resolve these natively instead of Webpack/Turbopack bundling them.
  // pdf-parse and mammoth use native Node APIs that don't bundle cleanly in Next.js.
  serverExternalPackages: ["pdf-parse", "mammoth"],
};

export default nextConfig;
