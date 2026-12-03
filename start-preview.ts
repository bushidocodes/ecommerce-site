import { randomBytes } from 'node:crypto';
import { createRequire } from 'module';

// No hardcoded secret: if SESSION_SECRET isn't set, use a random one for this process only.
// Sessions won't survive a restart; set SESSION_SECRET in .env to keep them.
if (!process.env.SESSION_SECRET) {
  process.env.SESSION_SECRET = randomBytes(32).toString('hex');
  console.warn(
    'SESSION_SECRET is not set; using a random per-process secret for this preview.'
  );
}

// Dynamic import ensures SESSION_SECRET is set before the server module loads.
// server/start.js exports the app but only calls listen() when run as main,
// so we call it ourselves here.
const { default: app } = await import('./server/start.js');

const require = createRequire(import.meta.url);
const pkg = require('./package.json');
const port = process.env.PORT || 1337;

const server = app.listen(port, () => {
  console.log(`--- Started HTTP Server for ${pkg.name} ---`);
  console.log(`Listening on ${JSON.stringify(server.address())}`);
});
