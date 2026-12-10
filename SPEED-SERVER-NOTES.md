# Server-side speed settings (not applied — paste into your web server config)

This project is static HTML/CSS/JS with no build step and no server config in
this repo. The items below are server-level settings that can't be set from
the files themselves — apply them on whatever serves this site (nginx shown;
an Apache/.htaccess or Netlify/`_headers` equivalent exists for all of these
if that's the actual host).

## 1. Gzip / Brotli compression

```nginx
# Brotli (preferred, needs ngx_brotli module)
brotli on;
brotli_comp_level 5;
brotli_types
    text/html text/css text/plain text/xml
    application/javascript application/json application/xml+rss
    image/svg+xml;

# Gzip fallback for clients/caches without brotli support
gzip on;
gzip_vary on;
gzip_comp_level 6;
gzip_min_length 256;
gzip_types
    text/html text/css text/plain text/xml
    application/javascript application/json application/xml+rss
    image/svg+xml;
```

## 2. Long cache headers for static assets

Images, CSS and JS in this project are not fingerprinted/hashed per build, so
use a moderate max-age with revalidation rather than a 1-year immutable cache
(an immutable cache would hide any future edit to `theme.css`/`theme.js`
until the cache expires).

```nginx
location ~* \.(?:png|jpe?g|webp|svg|gif|ico|woff2?|ttf)$ {
    expires 30d;
    add_header Cache-Control "public, max-age=2592000, stale-while-revalidate=86400";
    access_log off;
}

location ~* \.(?:css|js)$ {
    expires 7d;
    add_header Cache-Control "public, max-age=604800, stale-while-revalidate=86400";
    access_log off;
}

location ~* \.html$ {
    add_header Cache-Control "public, max-age=0, must-revalidate";
}
```

If/when assets get content-hashed filenames in a future build step, switch
the images/css/js block to `expires 1y; add_header Cache-Control "public,
max-age=31536000, immutable";` instead.

## 3. HTTP/2 or HTTP/3

Make sure the server is serving over HTTP/2 (or HTTP/3/QUIC) so the many
small SVG/icon requests on this site multiplex over one connection instead
of queuing on HTTP/1.1.

```nginx
listen 443 ssl http2;
```

## 4. Preconnect already handled in HTML

`index.html` and friends already carry
`<link rel="preconnect" href="https://www.google-analytics.com">` etc. in
`<head>` — no server change needed for that, just listed here so it isn't
duplicated at the server level.
