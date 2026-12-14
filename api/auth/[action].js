import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { getDatabase } from '../../server/mongo.js';

const SESSION_COOKIE = 'medsnap_session';
const SESSION_DAYS = 7;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_ATTEMPTS = 12;
const attempts = new Map();

function json(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

function getAction(req) {
  if (req.params?.action) return req.params.action;
  if (req.query?.action) return req.query.action;
  return new URL(req.url, 'http://localhost').pathname.split('/').filter(Boolean).at(-1);
}

function cookieValue(req, cookieName) {
  const header = req.headers.cookie;
  if (!header) return null;
  const cookies = Array.isArray(header) ? header.join(';') : header;
  const entry = cookies.split(';').map((value) => value.trim()).find((value) => value.startsWith(`${cookieName}=`));
  return entry ? decodeURIComponent(entry.slice(cookieName.length + 1)) : null;
}

function writeSessionCookie(req, res, token) {
  const secure = process.env.NODE_ENV === 'production' || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_DAYS * 24 * 60 * 60}${secure ? '; Secure' : ''}`
  );
}

function clearSessionCookie(req, res) {
  const secure = process.env.NODE_ENV === 'production' || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure ? '; Secure' : ''}`
  );
}

function getClientKey(req, email) {
  const forwardedFor = req.headers['x-forwarded-for'];
  const ip = typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : 'unknown';
  return `${ip}:${email}`;
}

function enforceAuthLimit(req, email) {
  const key = getClientKey(req, email);
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || now - current.startedAt >= RATE_WINDOW_MS) {
    attempts.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= MAX_AUTH_ATTEMPTS) return false;
  current.count += 1;
  if (attempts.size > 10000) {
    for (const [attemptKey, value] of attempts) {
      if (now - value.startedAt >= RATE_WINDOW_MS) attempts.delete(attemptKey);
    }
  }
  return true;
}

function safeUser(user) {
  return { id: user._id.toString(), email: user.email, name: user.fullName };
}

async function createSession(req, res, database, user) {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await database.collection('sessions').insertOne({
    tokenHash,
    userId: user._id,
    createdAt: new Date(),
    expiresAt,
  });
  writeSessionCookie(req, res, token);
}

function validateCredentials(emailValue, passwordValue, fullNameValue, isSignup) {
  const email = typeof emailValue === 'string' ? emailValue.trim().toLowerCase() : '';
  const password = typeof passwordValue === 'string' ? passwordValue : '';
  const fullName = typeof fullNameValue === 'string' ? fullNameValue.trim() : '';

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter a valid email address.' };
  }
  if (isSignup && (fullName.length < 1 || fullName.length > 80)) {
    return { error: 'Enter a name between 1 and 80 characters.' };
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    return { error: 'Password must be 72 bytes or fewer.' };
  }
  if (isSignup && password.length < 8) {
    return { error: 'Use a password with at least 8 characters.' };
  }
  if (!isSignup && password.length < 1) {
    return { error: 'Enter your password.' };
  }
  return { email, password, fullName };
}

export default async function handler(req, res) {
  const action = getAction(req);
  const isRead = action === 'me' && req.method === 'GET';
  if (action !== 'me' && !['signup', 'signin', 'logout'].includes(action)) {
    return json(res, 404, { error: 'Authentication endpoint not found.' });
  }
  if (action === 'me' && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return json(res, 405, { error: 'Method not allowed.' });
  }
  if (!isRead && req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed.' });
  }

  const configured = Boolean(process.env.MONGODB_URI?.trim());
  if (!configured) {
    if (isRead) return json(res, 200, { configured: false, user: null });
    return json(res, 503, { error: 'MongoDB authentication is not configured on this deployment.' });
  }

  try {
    const database = await getDatabase();
    const users = database.collection('users');
    const sessions = database.collection('sessions');

    if (action === 'me') {
      const token = cookieValue(req, SESSION_COOKIE);
      if (!token) return json(res, 200, { configured: true, user: null });
      const tokenHash = createHash('sha256').update(token).digest('hex');
      const session = await sessions.findOne({ tokenHash, expiresAt: { $gt: new Date() } });
      if (!session) {
        clearSessionCookie(req, res);
        return json(res, 200, { configured: true, user: null });
      }
      const user = await users.findOne({ _id: session.userId }, { projection: { email: 1, fullName: 1 } });
      if (!user) {
        await sessions.deleteOne({ _id: session._id });
        clearSessionCookie(req, res);
        return json(res, 200, { configured: true, user: null });
      }
      return json(res, 200, { configured: true, user: safeUser(user) });
    }

    if (action === 'logout') {
      const token = cookieValue(req, SESSION_COOKIE);
      if (token) {
        const tokenHash = createHash('sha256').update(token).digest('hex');
        await sessions.deleteOne({ tokenHash });
      }
      clearSessionCookie(req, res);
      return json(res, 200, { ok: true });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const validated = validateCredentials(body.email, body.password, body.fullName, action === 'signup');
    if (validated.error) return json(res, 400, { error: validated.error });
    const { email, password, fullName } = validated;
    if (!enforceAuthLimit(req, email)) {
      return json(res, 429, { error: 'Too many attempts. Wait 15 minutes and try again.' });
    }

    if (action === 'signup') {
      const passwordHash = await bcrypt.hash(password, 12);
      let user;
      try {
        const result = await users.insertOne({
          email,
          fullName,
          passwordHash,
          createdAt: new Date(),
        });
        user = { _id: result.insertedId, email, fullName };
      } catch (error) {
        if (error?.code === 11000) return json(res, 409, { error: 'An account with this email already exists.' });
        throw error;
      }
      await createSession(req, res, database, user);
      return json(res, 201, { user: safeUser(user) });
    }

    const user = await users.findOne({ email });
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !passwordMatches) return json(res, 401, { error: 'Invalid email or password.' });

    await createSession(req, res, database, user);
    return json(res, 200, { user: safeUser(user) });
  } catch (error) {
    console.error('MongoDB authentication request failed:', error?.message ?? 'Unknown error');
    return json(res, 503, { error: 'Authentication service is temporarily unavailable. Check the server configuration and try again.' });
  }
}
