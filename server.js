import app from './app.js';
import { pool } from './db/pool.js';
const PORT = process.env.PORT || 3001;
if (process.env.NODE_ENV === 'production') {
  const missing = ['DATABASE_URL', 'JWT_SECRET'].filter((key) => !process.env[key]);
  if (missing.length) { console.error(`Missing environment variables: ${missing.join(', ')}`); process.exit(1); }
}
const server = app.listen(PORT, () => console.log(`API running on port ${PORT}`));
let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down`);
  server.close(async () => { try { await pool.end(); } finally { process.exit(0); } });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
