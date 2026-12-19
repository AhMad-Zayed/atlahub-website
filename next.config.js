const { withPayload } = require('@payloadcms/next/withPayload');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/((?!_next/static|_next/image|assets|pics|uploads).*)',
        headers: [
          { key: 'Vary', value: 'Accept' },
        ],
      },
    ];
  },
};

module.exports = withPayload(nextConfig);
