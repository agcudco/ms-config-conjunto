import type { NextConfig } from 'next';

const usersApi = process.env.USERS_API_URL ?? 'http://127.0.0.1:3001/api/v1';

const config: NextConfig = {
  output: process.env.NEXT_STANDALONE === '1' ? 'standalone' : undefined,
  async rewrites() {
    return [{ source: '/api/users-service/:path*', destination: `${usersApi.replace(/\/$/, '')}/:path*` }];
  },
};

export default config;
