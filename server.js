const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const localApi = require('./lib/localApi');
const port = Number(process.env.PORT || 3001);
const buildDirectory = path.join(__dirname, 'build');

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

async function serveFrontend(request, response, pathname) {
  let requestedPath;
  try {
    requestedPath = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400).end('Invalid URL.');
    return;
  }

  const relativePath = requestedPath === '/' ? 'index.html' : requestedPath.replace(/^\/+/, '');
  let filePath = path.resolve(buildDirectory, relativePath);
  if (!filePath.startsWith(`${buildDirectory}${path.sep}`) && filePath !== path.join(buildDirectory, 'index.html')) {
    response.writeHead(400).end('Invalid path.');
    return;
  }

  try {
    const file = await fs.promises.stat(filePath);
    if (!file.isFile()) throw new Error('Not a file');
  } catch {
    filePath = path.join(buildDirectory, 'index.html');
    try {
      await fs.promises.access(filePath);
    } catch {
      response.writeHead(404).end('Frontend build not found. Run npm run build first.');
      return;
    }
  }

  response.writeHead(200, {
    'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  });
  fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);

  if (url.pathname.startsWith('/api/')) return localApi(request, response);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed.');
    return;
  }
  await serveFrontend(request, response, url.pathname);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. The API may already be running. Check it with: curl http://localhost:${port}/api/health`);
    process.exitCode = 1;
    return;
  }
  console.error('Could not start the portfolio server:', error);
  process.exitCode = 1;
});

server.listen(port, () => {
  console.log(`Portfolio server listening on http://localhost:${port}`);
});
