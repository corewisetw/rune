'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const siteUrl = 'https://corewise.me/rune';

function localFileForPath(urlPath) {
    const relative = urlPath.replace(/^\/rune\/?/, '');
    const normalized = relative.endsWith('/') ? `${relative}index.html` : relative;
    return path.resolve(root, normalized || 'index.html');
}

test('production SEO URLs and all linked icon files use the configured subpath', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.match(html, /<base href="\/rune\/">/);
    assert.match(html, new RegExp(`<link rel="canonical"\\s+href="${siteUrl.replaceAll('.', '\\.')}/">`));
    assert.match(html, new RegExp(`property="og:url"\\s+content="${siteUrl.replaceAll('.', '\\.')}/"`));
    assert.match(html, new RegExp(`property="og:image"\\s+content="${siteUrl.replaceAll('.', '\\.')}/assets/icons/og-image\\.png"`));
    assert.match(html, new RegExp(`name="twitter:image"\\s+content="${siteUrl.replaceAll('.', '\\.')}/assets/icons/og-image\\.png"`));
    assert.doesNotMatch(html, /yourdomain\.com|kofi-btn\.png/);

    for (const [, urlPath] of html.matchAll(/(?:href|src)="(\/rune\/assets\/icons\/[^"#?]+)"/g)) {
        assert.ok(fs.existsSync(localFileForPath(urlPath)), `Missing referenced asset: ${urlPath}`);
    }

    const og = fs.readFileSync(path.join(root, 'assets/icons/og-image.png'));
    assert.equal(og.toString('ascii', 1, 4), 'PNG');
    assert.equal(og.readUInt32BE(16), 1200);
    assert.equal(og.readUInt32BE(20), 630);
});

test('PWA manifest is scoped to /rune and references deployed icons', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.match(html, /<link rel="manifest"\s+href="\/rune\/site\.webmanifest"/);

    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
    assert.equal(manifest.start_url, '/rune/');
    assert.equal(manifest.scope, '/rune/');
    assert.ok(manifest.icons.length > 0);
    for (const icon of manifest.icons) {
        assert.ok(icon.src.startsWith('/rune/'), `Manifest icon outside /rune: ${icon.src}`);
        assert.ok(fs.existsSync(localFileForPath(icon.src)), `Missing manifest icon: ${icon.src}`);
    }
});

test('sitemap contains only existing URLs under /rune and robots points to it', () => {
    const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
    const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
    assert.equal(locations.length, 26);

    for (const url of locations) {
        assert.equal(url.origin, 'https://corewise.me');
        assert.ok(url.pathname.startsWith('/rune/'), `URL outside site prefix: ${url}`);
        assert.ok(fs.existsSync(localFileForPath(url.pathname)), `Sitemap target is missing: ${url}`);
    }

    const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
    assert.match(robots, /Sitemap: https:\/\/corewise\.me\/rune\/sitemap\.xml/);
    assert.match(robots, /robots\.txt when deploying the site under this subpath/i);
});

test('frontend quota and backend API burst limit are sourced from one config file', () => {
    const config = require('../js/config/app-config.js');
    const server = fs.readFileSync(path.join(root, 'examples/server.example.js'), 'utf8');
    const app = fs.readFileSync(path.join(root, 'js/app-main.js'), 'utf8');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

    assert.equal(config.usageLimits.dailyFreeInterpretations, 3);
    assert.equal(config.apiRateLimit.limit, 20);
    assert.match(server, /createIpRateLimiter\(appConfig\.apiRateLimit\)/);
    assert.match(server, /app\.use\('\/api\/interpret', apiRateLimit\);\s*app\.use\(express\.json\(\)\);/);
    assert.match(server, /app\.set\('trust proxy', trustedProxyHops\)/);
    assert.match(html, /js\/config\/app-config\.js/);
    assert.match(app, /new RateLimiter\(\)/);
    assert.match(app, /if \(this\.rateLimiter\.isExceeded\(\)\)/);
    assert.doesNotMatch(app, /if \(!this\.interpreter\.useBackup\)/);
});

test('rune directory and generated rune pages use working subpath links and canonicals', () => {
    const pages = [path.join(root, 'runes/index.html'), ...fs.readdirSync(path.join(root, 'runes'))
        .filter(name => name.endsWith('.html') && name !== 'index.html')
        .map(name => path.join(root, 'runes', name))];

    assert.equal(pages.length, 25);
    for (const file of pages) {
        const html = fs.readFileSync(file, 'utf8');
        assert.doesNotMatch(html, /yourdomain\.com|href="\/(?:runes|)\//);
        for (const [, urlPath] of html.matchAll(/href="(\/rune\/[^"#?]+)"/g)) {
            if (urlPath.startsWith('/rune/assets/')) continue;
            assert.ok(fs.existsSync(localFileForPath(urlPath)), `${path.basename(file)} links to missing ${urlPath}`);
        }
        const canonical = html.match(/<link rel="canonical"\s+href="([^"]+)"/);
        assert.ok(canonical, `${path.basename(file)} is missing canonical`);
        assert.ok(canonical[1].startsWith(`${siteUrl}/runes/`), `Unexpected canonical: ${canonical[1]}`);
    }
});
