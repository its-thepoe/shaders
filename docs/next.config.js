// @ts-check

if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
  if (typeof globalThis.localStorage.getItem !== 'function') {
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: () => null,
        setItem: () => null,
        removeItem: () => null,
        clear: () => null,
      },
      writable: true,
    });
  }
}


/**
 * @type {import('next').NextConfig}
 */
const config = {
  devIndicators: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  rewrites: async () => [
    {
      source: '/registry/:path*',
      destination: '/r/:path*.json',
    },
  ],
};

export default config;
