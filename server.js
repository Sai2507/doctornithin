const path = require('path');
const http = require('http');
const fs = require('fs');
const zlib = require('zlib');

const PORT = process.env.PORT || 3000;
const rootDir = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt', '.xml']);
const memCache = new Map();

function serveOptimizedFile(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl =
    ext === '.html' || ext === '.xml' || ext === '.txt' ? 'public, max-age=300' : 'public, max-age=604800';
  const acceptGzip = (req.headers['accept-encoding'] || '').includes('gzip');

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      return serveOptimizedFile(req, res, path.join(rootDir, 'index.html'));
    }

    const etag = `W/"${stats.size}-${Math.trunc(stats.mtimeMs)}"`;
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { ETag: etag, 'Cache-Control': cacheControl });
      return res.end();
    }

    const cacheKey = `${filePath}:${stats.mtimeMs}:${acceptGzip && COMPRESSIBLE.has(ext) ? 'gz' : 'raw'}`;
    if (memCache.has(cacheKey)) {
      const cached = memCache.get(cacheKey);
      res.writeHead(200, cached.headers);
      return res.end(cached.body);
    }

    fs.readFile(filePath, (readErr, buf) => {
      if (readErr) {
        res.writeHead(500);
        return res.end('Server Error');
      }

      if (acceptGzip && COMPRESSIBLE.has(ext)) {
        zlib.gzip(buf, { level: 6 }, (gzErr, gzBuf) => {
          const outBuf = gzErr ? buf : gzBuf;
          const headers = {
            'Content-Type': contentType,
            'Content-Encoding': gzErr ? 'identity' : 'gzip',
            'Cache-Control': cacheControl,
            ETag: etag,
            Vary: 'Accept-Encoding'
          };
          if (outBuf.length < 1024 * 1024) memCache.set(cacheKey, { headers, body: outBuf });
          res.writeHead(200, headers);
          res.end(outBuf);
        });
      } else {
        const headers = {
          'Content-Type': contentType,
          'Cache-Control': cacheControl,
          ETag: etag
        };
        if (buf.length < 1024 * 1024) memCache.set(cacheKey, { headers, body: buf });
        res.writeHead(200, headers);
        res.end(buf);
      }
    });
  });
}

let useExpress = false;
try {
  require.resolve('express');
  useExpress = true;
} catch (e) {
  useExpress = false;
}

function resolveStaticOrIndex(reqPath, candidate, cb) {
  fs.stat(candidate, (err, st) => {
    if (!err && st.isFile()) {
      return cb(candidate, null);
    }
    const dirIdx = path.join(candidate, 'index.html');
    fs.stat(dirIdx, (idxErr, idxSt) => {
      if (!idxErr && idxSt.isFile()) {
        if (!reqPath.endsWith('/')) {
          return cb(null, reqPath + '/');
        }
        return cb(dirIdx, null);
      }
      const slug = reqPath.replace(/^\/+|\/+$/g, '');
      if (slug && !slug.includes('/')) {
        const legacyCondIdx = path.join(rootDir, 'conditions', slug, 'index.html');
        return fs.stat(legacyCondIdx, (condErr, condSt) => {
          if (!condErr && condSt.isFile()) {
            return cb(null, '/conditions/' + slug + '/');
          }
          return cb(path.join(rootDir, 'index.html'), null);
        });
      }
      return cb(path.join(rootDir, 'index.html'), null);
    });
  });
}

if (useExpress) {
  const express = require('express');
  const app = express();

  app.get(['/', '/index.html'], (req, res) => serveOptimizedFile(req, res, path.join(rootDir, 'index.html')));
  app.get(['/indexold', '/indexold.html'], (req, res) => serveOptimizedFile(req, res, path.join(rootDir, 'indexold.html')));
  app.get(['/index2', '/index2.html'], (req, res) => serveOptimizedFile(req, res, path.join(rootDir, 'index2.html')));

  app.use((req, res) => {
    const cleanRel = decodeURIComponent(req.path.replace(/^\/+/, ''));
    const candidate = path.normalize(path.join(rootDir, cleanRel));
    if (!candidate.startsWith(rootDir)) {
      return res.status(403).end('Forbidden');
    }
    resolveStaticOrIndex(req.path, candidate, (resolvedPath, redirectTo) => {
      if (redirectTo) return res.redirect(301, redirectTo);
      return serveOptimizedFile(req, res, resolvedPath);
    });
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} (Express + Gzip/Cache)`);
  });
} else {
  const server = http.createServer((req, res) => {
    let reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    if (reqPath === '/indexold') reqPath = '/indexold.html';
    if (reqPath === '/index2') reqPath = '/index2.html';

    const cleanRel = decodeURIComponent(reqPath.replace(/^\/+/, ''));
    const candidate = path.normalize(path.join(rootDir, cleanRel));
    if (!candidate.startsWith(rootDir)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    resolveStaticOrIndex(reqPath, candidate, (resolvedPath, redirectTo) => {
      if (redirectTo) {
        res.writeHead(301, { Location: redirectTo });
        return res.end();
      }
      return serveOptimizedFile(req, res, resolvedPath);
    });
  });

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} (Native HTTP + Gzip/Cache)`);
  });
}
