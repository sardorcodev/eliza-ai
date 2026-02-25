/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict mode helps catch bugs during development
  reactStrictMode: true,

  // Expose the API URL to the browser bundle via an environment variable.
  // Override with NEXT_PUBLIC_API_URL in .env.local for production deploys.
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? "http://0.0.0.0:10000",
  },
};

export default nextConfig;
