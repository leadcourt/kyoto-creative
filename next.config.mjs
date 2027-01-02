import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
// Some deployment adapters inspect next.config before invoking the build script.
if (!fs.existsSync('reference/static-assets.json')) {
  execFileSync(process.execPath, ['scripts/prepare-assets.mjs'], { stdio: 'inherit' });
}
const { prefix, files } = JSON.parse(fs.readFileSync('reference/static-assets.json', 'utf8'));
const assetsIndex = JSON.parse(fs.readFileSync('reference/assets.json', 'utf8'));

const dynamicChunkRewrites = Object.entries(assetsIndex)
  .filter(([url]) => url.startsWith('https://kota.co.uk/_next/static/chunks/'))
  .map(([url, refPath]) => {
    const pathname = new URL(url).pathname;
    if (/[()[\]]/.test(pathname)) return null;
    const destination = files?.[path.basename(refPath)];
    return destination ? { source: pathname, destination } : null;
  })
  .filter(Boolean);

// Dynamic webpack chunk stored under __files by sha256(url)
const dynamicChunkDest = files?.['f660f8a10a21dbbfb7ba3e37ffacf86374832d47832277299c962eaa9963fc20.js'];
if (dynamicChunkDest) {
  dynamicChunkRewrites.push({
    source: '/_next/static/chunks/8627a13e.4b33fc07b2048edf.js',
    destination: dynamicChunkDest,
  });
}
/** Keep captured assets on the static CDN, outside the server function. */
const config = {
  poweredByHeader: false,
  outputFileTracingExcludes: { '/*': ['./reference/assets/**/*', './public/**/*', './intern/**/*', './reports/**/*'] },
  async headers() {
    return [
      { source: '/__static/:asset*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/__assets/:asset*', headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' }] },
      { source: '/studio', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/studio/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  async redirects() {
    return [
      {
        source: '/service/visual-identity',
        destination: '/service/brand-identity-creative',
        statusCode: 301,
      },
      { source: '/services', destination: '/service/web-app', statusCode: 301 },
      {
        source: '/services/apps-development',
        destination: '/service/app-design-development',
        statusCode: 301,
      },
      {
        source: '/services/marketing-advertising',
        destination: '/service/marketing',
        statusCode: 301,
      },
      {
        source: '/service/growth-marketing',
        destination: '/service/ai-automations',
        statusCode: 301,
      },
      {
        source: '/rt-portfolios/interactfinancial',
        destination: '/work/interactfinancial.ca',
        statusCode: 301,
      },
      {
        source: '/our-agency',
        destination: '/agency',
        statusCode: 301,
      },
      { source: '/index', destination: '/', statusCode: 301 },
      { source: '/service/branding', destination: '/service/brand-identity-creative', statusCode: 301 },
      { source: '/service/web-app/creative-web-design', destination: '/service/website-design-development', statusCode: 301 },
      { source: '/marketing', destination: '/service/marketing', statusCode: 301 },
      { source: '/brand-strategy-positioning', destination: '/service/brand-strategy-positioning', statusCode: 301 },
      { source: '/content-campaigns-pr', destination: '/service/content-campaigns-pr', statusCode: 301 },
      { source: '/paid-media-performance', destination: '/service/paid-media-performance', statusCode: 301 },
      { source: '/brand-identity-creative', destination: '/service/brand-identity-creative', statusCode: 301 },
      { source: '/web-app', destination: '/service/web-app', statusCode: 301 },
      { source: '/website-design-development', destination: '/service/website-design-development', statusCode: 301 },
      { source: '/product-design-ux', destination: '/service/product-design-ux', statusCode: 301 },
      { source: '/app-design-development', destination: '/service/app-design-development', statusCode: 301 },
      { source: '/ai-automations', destination: '/service/ai-automations', statusCode: 301 },
      { source: '/intelligent-document-data-processing', destination: '/service/intelligent-document-data-processing', statusCode: 301 },
      { source: '/autonomous-ai-agents-copilots', destination: '/service/autonomous-ai-agents-copilots', statusCode: 301 },
      { source: '/workflow-orchestration-api-integration', destination: '/service/workflow-orchestration-api-integration', statusCode: 301 },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // 0. Exact captured /_next/static/chunks/* assets (including dynamic/RSC chunks without ?replica=)
        ...dynamicChunkRewrites,
        // 1. Captured replica assets requested by captured pages with ?replica=
        {
          source: '/_next/static/:asset*',
          has: [{ type: 'query', key: 'replica' }],
          destination: prefix + '/__assets/kota.co.uk/_next/static/:asset*',
        },
        // 2. Captured CSS stylesheets (named as [0-9a-f]{16}.css)
        {
          source: '/_next/static/css/:hash([0-9a-f]{16}\\.css)',
          destination: prefix + '/__assets/kota.co.uk/_next/static/css/:hash',
        },
        // 3. Captured media assets (fonts, woff2, noise textures)
        {
          source: '/_next/static/media/:asset*',
          destination: prefix + '/__assets/kota.co.uk/_next/static/media/:asset*',
        },
        // 4. Captured Next image optimizer
        { source: '/_next/image', destination: '/__assets/kota.co.uk/_next/image' },
        // 5. Captured third-party and cdn assets
        { source: '/__assets/:asset*', destination: prefix + '/__assets/:asset*' },
      ],
      fallback: [
        // Catch-all fallback for any remaining captured assets without intercepting Studio/internal chunks
        { source: '/_next/static/:asset*', destination: prefix + '/__assets/kota.co.uk/_next/static/:asset*' },
      ],
    };
  },
};
export default config;
