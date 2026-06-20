/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/skrew/login',
        destination: '/skrew/dashboard',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
