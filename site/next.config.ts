import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The thumbnail renderer must not share Next's build lock/output with the site.
  distDir: process.env.GALLERY_CAPTURE === '1' ? '.next-capture' : '.next',
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'mdx'],
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default createMDX({ options: { remarkPlugins: ['remark-gfm'] } })(nextConfig);
