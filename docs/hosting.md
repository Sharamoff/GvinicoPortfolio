# Hosting checklist for Gvinico

[Deployment guide](README.md#hosting) · [Production audit](performance.md)

Apply these recommendations only to [the case study](https://www.sharamoff.com/_gvinico/). The audit found Nginx and Plesk response headers. Confirm which server or CDN delivers static files before changing settings. If the panel has no suitable controls, send the request below to hosting support.

## 1. Enable compression for the heading player

The server already returns the correct `application/wasm` MIME type. Keep it. The player was delivered uncompressed even though the browser accepted Brotli.

- Enable Brotli for `application/wasm` with gzip as a fallback. If only gzip is available, enable it for this type.
- Keep the public URL `/_gvinico/vendor/dotlottie-player.wasm`. The server should select the encoding using `Accept-Encoding` and return `Vary: Accept-Encoding`. Keep the uncompressed response available to clients requesting `identity`.
- Preserve existing compression for HTML, CSS and JavaScript. No changes to the Lottie artwork or player code are required.

## 2. Set cache lifetimes appropriate for the current build

The current build reuses filenames across releases. The audit found validators such as `ETag` and `Last-Modified` on the player but no explicit freshness lifetime.

| Resource | Suggested response header now |
| --- | --- |
| `/_gvinico/` and `/_gvinico/index.html` | `Cache-Control: no-cache` |
| CSS, JS, WASM, JSON, Lottie, fonts, images and PDF with stable filenames | `Cache-Control: public, max-age=3600, must-revalidate` |

Keep validators enabled so unchanged files can return HTTP 304. With this policy a browser may reuse old assets for up to one hour. If updates must be visible immediately, use `no-cache` for those assets too. Purging a hosting cache does not clear a visitor's browser cache.

**Wait for versioned URLs before enabling one-year caching.** Use `public, max-age=31536000, immutable` only for individual files whose URL changes whenever their content changes. This includes files requested from JavaScript and CSS. Keep HTML revalidation enabled.

## 3. Verify the response

Run these read-only checks in PowerShell after the provider applies the settings. Each command makes a GET request and prints only the response headers.

```powershell
$site = 'https://www.sharamoff.com/_gvinico/'
$player = $site + 'vendor/dotlottie-player.wasm'
curl.exe -sS -D - -o NUL -H 'Accept-Encoding: br, gzip' $player
curl.exe -sS -D - -o NUL -H 'Accept-Encoding: identity' $player
curl.exe -sS -D - -o NUL $site
curl.exe -sS -D - -o NUL ($site + 'css/main.css')
```

Both player requests should return HTTP 200 and `Content-Type: application/wasm`. Expect `Content-Encoding: br` or `gzip` on the first response and no compression on the second. Check the cache headers against the table. In Chrome DevTools, disable the browser cache for the first load and check the transferred size. Re-enable caching for a repeat visit.

Open the page on desktop and mobile. Verify all seven headings, the SVG map, the section menu and the screenshot gallery. Check that the player loads from the local URL without falling back to an external server.

## 4. Investigate PageSpeed Insights separately

[PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fwww.sharamoff.com%2F_gvinico%2F) reported “Unable to resolve” during the audit. Google Public DNS returned both A and AAAA records and normal browser requests succeeded. The cause remains unknown.

Retry the canonical URL. If the error persists, record the UTC time and ask the provider to check external IPv4 and IPv6 connectivity, TLS certificate delivery, redirects and firewall or bot-filter logs for that request. An AAAA record alone does not confirm IPv6 connectivity. Avoid changing DNS or disabling protections without evidence of a fault.

## Request for hosting support

> Please scope these changes to https://www.sharamoff.com/_gvinico/ only. Enable Brotli or gzip for application/wasm, preserve the current MIME type and vary responses by Accept-Encoding. Please keep HTML on revalidation and set a one-hour cache lifetime with revalidation after expiry for static assets. Keep ETag or Last-Modified enabled. The site currently reuses filenames, so please leave immutable caching off. Please confirm the resulting headers for vendor/dotlottie-player.wasm and the HTML entry point.
