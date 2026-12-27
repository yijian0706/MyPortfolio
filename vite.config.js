import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';

const env = { ...loadEnv('', import.meta.dirname, ''), ...process.env };
// The live address. Set SITE_URL when the site moves to its own domain.
const SITE = (env.SITE_URL || 'https://my-portfolio-indol-theta-11.vercel.app').replace(/\/$/, '');
const EMAIL = env.CONTACT_EMAIL || '';

const NAME = 'Tan Yi Jian';
const PAGES = {
  '/': ['Tan Yi Jian | Full stack developer in Malaysia', 'Full stack developer in Malaysia. Websites, WebGL, and the monitoring, ranking and AI agent systems that run behind them.', 'og.jpg'],
  '/work/ai-office/': ['AI office, a 3D home for seven agents | Tan Yi Jian', 'A three.js house where seven Claude Code agents live, work and hold a daily meeting. Built with Node.js, no framework.', 'office-day.webp'],
  '/work/veil/': ['VEIL 01, a WebGL product story | Tan Yi Jian', 'A concept headset modelled in code with three.js, taken apart and rebuilt as you scroll.', 'veil-3.webp'],
  '/work/pearla/': ['Pearla, a clinic software concept | Tan Yi Jian', 'A concept SaaS site for beauty clinics with a raymarched WebGL pearl that follows the pointer.', 'pearla-0.webp'],
  '/work/worktrack/': ['WorkTrack, geofenced attendance | Tan Yi Jian', 'A Next.js and Express attendance system with a 200 metre geofence, time off requests and a live view of the team.', 'worktrack-team.webp'],
  '/work/lumiere/': ['Lumière, a skincare shop | Tan Yi Jian', 'A React and Express shop where prices, stock and rewards are decided on the server. Six bottles and one moving sun.', 'lumiere-day.webp'],
};

const person = { '@type': 'Person', '@id': `${SITE}/#me`, name: NAME, url: `${SITE}/`, jobTitle: 'Full stack developer', address: { '@type': 'PostalAddress', addressCountry: 'MY' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Tunku Abdul Rahman University of Management and Technology' }, sameAs: ['https://github.com/yijian0706', 'https://www.linkedin.com/in/jian-yi-45ab85360/'] };

function head(path) {
  const [title, desc, img] = PAGES[path], url = SITE + path, image = `${SITE}/img/${img}`;
  const graph = path === '/'
    ? [person, { '@type': 'WebSite', '@id': `${SITE}/#site`, url, name: NAME, inLanguage: 'en', publisher: { '@id': `${SITE}/#me` } }, { '@type': 'ProfilePage', '@id': `${url}#page`, url, name: title, description: desc, mainEntity: { '@id': `${SITE}/#me` } }]
    : [person, { '@type': 'CreativeWork', '@id': `${url}#work`, url, name: title.split(' | ')[0], description: desc, image, creator: { '@id': `${SITE}/#me` } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: title.split(/, | \| /)[0], item: url }] }];
  return `<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

const part = f => readFileSync(resolve(import.meta.dirname, 'src/partials', f), 'utf8');

const site = {
  name: 'site',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path, server }) {
      const page = path.replace(/index\.html$/, '');
      let out = html.replace('<!--head-->', () => part('head.html') + (PAGES[page] ? head(page) : ''))
        .replace('<!--header-->', () => part('header.html')).replace('<!--footer-->', () => part('footer.html'));
      if (!EMAIL) out = out.replace(/<!--email-->[\s\S]*?<!--\/email-->/g, '');
      out = out.replaceAll('{{email}}', EMAIL).replaceAll('{{site}}', server ? '' : SITE).replaceAll('{{year}}', new Date().getFullYear());
      for (const [a] of out.matchAll(/<a [^>]*href="https?:[^>]*>/g))
        if (!a.includes(`"${SITE}/`) && !a.includes('rel="nofollow noopener noreferrer"')) throw new Error(`External link without nofollow: ${a}`);
      return out;
    },
  },
  generateBundle() {
    const now = new Date().toISOString().replace(/\.\d+Z/, '+00:00');
    const urls = Object.keys(PAGES).map(p => `<url>\n<loc>${SITE}${p}</loc>\n<lastmod>${now}</lastmod>\n<priority>${p === '/' ? '1.0000' : '0.8000'}</priority>\n</url>`).join('\n');
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n` });
  },
};

export default defineConfig({
  appType: 'mpa',
  plugins: [site],
  build: { chunkSizeWarningLimit: 900, rollupOptions: { input: ['404.html', ...Object.keys(PAGES).map(p => `${p.slice(1)}index.html`)] } },
});
