import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cnamePath = resolve(projectRoot, 'CNAME');
const distPath = resolve(projectRoot, 'dist');

const sitemapFiles = {
  'maltonpharmacy.ca': 'sitemap-malton.xml',
  'gorewaypharmacy.ca': 'sitemap-goreway.xml',
};

const cname = (await readFile(cnamePath, 'utf8')).trim().toLowerCase();
const sitemapFile = sitemapFiles[cname];

if (!sitemapFile) {
  throw new Error(`Unsupported CNAME "${cname}". Add it to scripts/generate-domain-files.mjs.`);
}

await copyFile(
  resolve(projectRoot, 'public', sitemapFile),
  resolve(distPath, 'sitemap.xml'),
);

await writeFile(
  resolve(distPath, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: https://${cname}/sitemap.xml\n`,
);

console.log(`Generated domain files for ${cname}`);
