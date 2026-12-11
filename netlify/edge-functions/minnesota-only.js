// Lexonia Pro Clean - Netlify - Minnesota and Illinois only (owner request Dec 10 2026: "Limit site to the US, Minnesota";
// then "do MN and IL ... My VPN is IL. I don't want to be unable to access my own site while on VPN").
// People whose connection Netlify places outside Minnesota or Illinois, US, get the "Not available in your region" page (status 403)
// on every page. Files (images, styles, scripts, fonts, prices.json, sitemap.xml, robots.txt, llms.txt, the IndexNow key)
// are not checked, and form posts pass.
// Machine readers pass by user agent, so the site stays in search and AI results and the business tools keep working:
// search engines and AI search, Google Business Profile link verification, Facebook/Meta and other link previews,
// Make (the quote email and the daily article link check) and the weekly site check (user agent LexoniaProCleanSiteCheck).
// India and Pakistan stay blocked for everyone by the redirect rule in netlify.toml.
const MACHINES = /googlebot|google-inspectiontool|googleother|google-extended|adsbot-google|mediapartners-google|apis-google|feedfetcher-google|google-site-verification|google-businesslinkverification|storebot-google|bingbot|bingpreview|msnbot|adidxbot|duckduckbot|applebot|bravebot|gptbot|oai-searchbot|chatgpt-user|perplexitybot|perplexity-user|claudebot|claude-user|claude-searchbot|amazonbot|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalads|meta-externalfetcher|meta-webindexer|hatchfeed|linkedinbot|twitterbot|slackbot|whatsapp|telegrambot|discordbot|skypeuripreview|make\/production|lexoniaprocleansitecheck/i;
const ALLOWED_STATES = ['MN', 'IL'];   // Minnesota (customers) and Illinois (the owner's VPN)
const FILE = /\.(?!html?$)[a-z0-9]+$/i;   // a path ending in a file extension other than .html

export default async (request, context) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return;
  const url = new URL(request.url);
  if (FILE.test(url.pathname)) return;
  const geo = context.geo || {};
  if (geo.country?.code === 'US' && ALLOWED_STATES.includes(geo.subdivision?.code)) return;
  if (MACHINES.test(request.headers.get('user-agent') || '')) return;
  const page = await fetch(new URL('/unavailable.html', url));
  return new Response(request.method === 'HEAD' ? null : await page.text(), {
    status: 403,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
    },
  });
};

export const config = {
  path: '/*',
  excludedPath: ['/unavailable.html', '/img/*', '/fonts/*', '/audio/*'],
};
