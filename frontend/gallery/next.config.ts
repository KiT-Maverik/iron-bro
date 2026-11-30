import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    transpilePackages: ['@art/api', '@art/api-hooks', '@art/contracts'],
};

export default nextConfig;
