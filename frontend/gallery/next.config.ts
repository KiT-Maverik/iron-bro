import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    transpilePackages: ['@iron-bro/api', '@iron-bro/api-hooks', '@iron-bro/contracts'],
};

export default nextConfig;
