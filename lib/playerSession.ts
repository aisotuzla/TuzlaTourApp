export interface PlayerSessionUser {
  id: string;
  email: string | null;
  user_metadata: {
    display_name: string;
  };
}

export interface PlayerSession {
  access_token: string;
  user: PlayerSessionUser;
}

const PLAYER_ID_KEY = 'tuzla_player_id';
const PLAYER_NAME_KEY = 'tuzla_player_name';
const PLAYER_EMAIL_KEY = 'tuzla_player_email';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getStoredPlayerSession(): PlayerSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const id = localStorage.getItem(PLAYER_ID_KEY);
    if (!id || !UUID_REGEX.test(id)) return null;
    const displayName = localStorage.getItem(PLAYER_NAME_KEY) || 'Tuzla Explorer';
    const email = localStorage.getItem(PLAYER_EMAIL_KEY) || null;
    return {
      access_token: id,
      user: {
        id,
        email,
        user_metadata: { display_name: displayName },
      },
    };
  } catch {
    return null;
  }
}

export async function ensurePlayerSession(displayName?: string): Promise<PlayerSession> {
  const existing = getStoredPlayerSession();
  if (existing) {
    if (displayName && typeof window !== 'undefined') {
      try {
        localStorage.setItem(PLAYER_NAME_KEY, displayName);
        existing.user.user_metadata.display_name = displayName;
      } catch {
        // ignore storage errors
      }
    }
    return existing;
  }

  const id = generateUuid();
  const name = displayName || 'Tuzla Explorer';
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PLAYER_ID_KEY, id);
      localStorage.setItem(PLAYER_NAME_KEY, name);
    } catch {
      // ignore storage errors
    }
  }

  return {
    access_token: id,
    user: {
      id,
      email: null,
      user_metadata: { display_name: name },
    },
  };
}

export function updateStoredPlayerProfile(updates: { displayName?: string; email?: string | null }): PlayerSession | null {
  if (typeof window === 'undefined') return null;
  try {
    if (updates.displayName !== undefined) {
      localStorage.setItem(PLAYER_NAME_KEY, updates.displayName);
    }
    if (updates.email !== undefined) {
      if (updates.email) {
        localStorage.setItem(PLAYER_EMAIL_KEY, updates.email);
      } else {
        localStorage.removeItem(PLAYER_EMAIL_KEY);
      }
    }
  } catch {
    // ignore storage errors
  }
  return getStoredPlayerSession();
}
