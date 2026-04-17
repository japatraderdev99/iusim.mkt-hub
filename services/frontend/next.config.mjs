

const nextConfig = {
  output: 'standalone',
  images: {
    domains: ['pynlxpsdeeqamsbvparg.supabase.co'],
    dangerouslyAllowSVG: true,
  },
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
};

export default nextConfig;
