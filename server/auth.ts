import type { NextFunction, Request, Response } from 'express';
import { getDocument, getFirebaseConfig } from './firestoreRest.ts';

export const BOOTSTRAP_ADMIN_EMAIL = 'meghanachaitra79@gmail.com';

export interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  isAdmin: boolean;
  idToken: string;
}

export interface AuthenticatedRequest extends Request {
  verifiedUser?: VerifiedUser;
}

interface IdentityToolkitUser {
  localId?: string;
  email?: string;
  emailVerified?: boolean;
  displayName?: string;
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 20 ? token : null;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedUser | null> {
  const { apiKey } = getFirebaseConfig();
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as { users?: IdentityToolkitUser[] };
  const user = data.users?.[0];
  if (!user || !user.localId || !user.email) {
    return null;
  }

  const email = user.email.toLowerCase();
  const emailVerified = Boolean(user.emailVerified);

  let isAdmin = false;
  if (emailVerified) {
    if (email === BOOTSTRAP_ADMIN_EMAIL) {
      isAdmin = true;
    } else {
      try {
        const adminDoc = await getDocument<{ role?: string }>('admins', user.localId, idToken);
        isAdmin = adminDoc?.role === 'admin';
      } catch {
        isAdmin = false;
      }
    }
  }

  return {
    uid: user.localId,
    email,
    emailVerified,
    displayName: user.displayName || email,
    isAdmin,
    idToken,
  };
}

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required. Please sign in as an administrator.' });
      return;
    }

    const user = await verifyFirebaseIdToken(token);
    if (!user) {
      res.status(401).json({ error: 'Invalid or expired authentication token.' });
      return;
    }

    if (!user.emailVerified || !user.isAdmin) {
      res.status(403).json({ error: 'Access denied. Studio administrator privileges are required.' });
      return;
    }

    req.verifiedUser = user;
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify administrator credentials.' });
  }
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req);
    if (token) {
      const user = await verifyFirebaseIdToken(token);
      if (user) {
        req.verifiedUser = user;
      }
    }
  } catch {
    // Ignore invalid optional tokens; caller remains unauthenticated
  }
  next();
}
