// Fail fast on unsafe configuration instead of silently running insecure.
const isProd = process.env.NODE_ENV === 'production';

export function validateEnv() {
  const problems = [];
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'change-me' || secret.length < 32) {
    if (isProd) problems.push('JWT_SECRET must be set to a random string of 32+ characters');
    else console.warn('[WARN] Weak JWT_SECRET. Generate one: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
  }
  if (isProd && !process.env.CLIENT_URL) problems.push('CLIENT_URL must be set in production (CORS allow-list)');
  if (!process.env.MONGO_URI) problems.push('MONGO_URI is required');
  if (problems.length) {
    console.error('Configuration errors:\n - ' + problems.join('\n - '));
    process.exit(1);
  }
}

// Comma-separated allow-list; wildcard only outside production.
export function corsOrigins() {
  const list = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
  return list.length ? list : isProd ? [] : true;
}
