import { fetchPublishedBlogPosts } from './sanity/posts.js';

const BASE_URL = 'https://www.kyotocreative.com';

const CANONICAL_PAGES = [
  { url: 'https://www.kyotocreative.com/', changefreq: 'weekly', priority: '1.0' },
  { url: 'https://www.kyotocreative.com/work', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://www.kyotocreative.com/work/88pilot', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/work/leadcourt', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/work/interactfinancial.ca', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/work/green-square-infra', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/work/johnruggieri', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/work/seven-gate-holdings', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/work/hr-training-partners', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/contact', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/marketing', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://www.kyotocreative.com/brand-strategy-positioning', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/content-campaigns-pr', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/paid-media-performance', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/brand-identity-creative', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/web-app', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://www.kyotocreative.com/website-design-development', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/product-design-ux', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/app-design-development', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/ai-automations', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://www.kyotocreative.com/intelligent-document-data-processing', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/autonomous-ai-agents-copilots', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://www.kyotocreative.com/workflow-orchestration-api-integration', changefreq: 'monthly', priority: '0.8' },
];

export async function generateSitemapXml() {
  const seenUrls = new Set();
  const entries = [];

  for (const page of CANONICAL_PAGES) {
    if (!seenUrls.has(page.url)) {
      seenUrls.add(page.url);
      entries.push(page);
    }
  }

  const blogListingUrl = `${BASE_URL}/blog`;
  if (!seenUrls.has(blogListingUrl)) {
    seenUrls.add(blogListingUrl);
    entries.push({ url: blogListingUrl, changefreq: 'weekly', priority: '0.8' });
  }

  try {
    const posts = await fetchPublishedBlogPosts();
    if (Array.isArray(posts)) {
      for (const post of posts) {
        const slug = post?.node?.slug;
        if (!slug) continue;
        const postUrl = `${BASE_URL}/blog/${slug}`;
        if (seenUrls.has(postUrl)) continue;
        seenUrls.add(postUrl);

        let lastmod = null;
        if (post?.node?.publishedAt) {
          const date = new Date(post.node.publishedAt);
          if (!Number.isNaN(date.getTime())) {
            lastmod = date.toISOString();
          }
        }

        entries.push({
          url: postUrl,
          changefreq: 'monthly',
          priority: '0.7',
          lastmod,
        });
      }
    }
  } catch (error) {
    console.error('Failed to include Sanity blog posts in sitemap:', error?.message || error);
  }

  const urlsXml = entries
    .map(page => {
      const lastmodXml = page.lastmod ? `\n    <lastmod>${page.lastmod}</lastmod>` : '';
      return `  <url>
    <loc>${page.url}</loc>${lastmodXml}
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

export function generateRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: https://www.kyotocreative.com/sitemap.xml
`;
}
