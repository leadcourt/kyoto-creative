import { fetchPublishedBlogPosts } from './sanity/posts.js';

const BASE_URL = 'https://kyotocreative.com';

const CANONICAL_PAGES = [
  // 8 Core pages
  { url: 'https://kyotocreative.com/', changefreq: 'weekly', priority: '1.0' },
  { url: 'https://kyotocreative.com/start-your-project', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://kyotocreative.com/blog', changefreq: 'weekly', priority: '0.8' },
  { url: 'https://kyotocreative.com/contact', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/faqs', changefreq: 'monthly', priority: '0.7' },
  { url: 'https://kyotocreative.com/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { url: 'https://kyotocreative.com/agency', changefreq: 'monthly', priority: '0.8' },
  // 7 Approved portfolio pages
  { url: 'https://kyotocreative.com/work/88pilot', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work/leadcourt', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work/interactfinancial.ca', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work/green-square-infra', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work/johnruggieri', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work/seven-gate-holdings', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/work/hr-training-partners', changefreq: 'monthly', priority: '0.8' },
  // 13 Approved service pages
  { url: 'https://kyotocreative.com/service/marketing', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://kyotocreative.com/service/brand-strategy-positioning', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/content-campaigns-pr', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/paid-media-performance', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/brand-identity-creative', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/web-app', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://kyotocreative.com/service/website-design-development', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/product-design-ux', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/app-design-development', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/ai-automations', changefreq: 'weekly', priority: '0.9' },
  { url: 'https://kyotocreative.com/service/autonomous-ai-agents-copilots', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/workflow-orchestration-api-integration', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/service/intelligent-document-data-processing', changefreq: 'monthly', priority: '0.8' },
  // 6 Industry pages
  { url: 'https://kyotocreative.com/agencies', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/b2b-tech-software-saas', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/b2b-transformation', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/healthcare', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/media-entertainment', changefreq: 'monthly', priority: '0.8' },
  { url: 'https://kyotocreative.com/retail', changefreq: 'monthly', priority: '0.8' },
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

Sitemap: https://kyotocreative.com/sitemap.xml
`;
}
