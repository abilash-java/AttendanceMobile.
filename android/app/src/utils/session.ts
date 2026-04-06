import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'user_session';
const SESSION_DURATION_MS = 30 * 60 * 1000;

export type StoredSession = {
  userName: string;
  userEmail?: string;
  accessToken: string;
  photo?: string;
  expiresAt: number;
};

export const saveSession = async (
  session: Omit<StoredSession, 'expiresAt'>
): Promise<void> => {
  const payload: StoredSession = {
    ...session,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(payload));
};

export const getSession = async (): Promise<StoredSession | null> => {
  const raw = await AsyncStorage.getItem(SESSION_KEY);

  if (!raw) {
    return null;
  }

  const parsed: StoredSession = JSON.parse(raw);

  if (Date.now() > parsed.expiresAt) {
    await AsyncStorage.removeItem(SESSION_KEY);
    return null;
  }

  return parsed;
};

export const clearSession = async (): Promise<void> => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

export const getRemainingSessionTime = async (): Promise<number> => {
  const raw = await AsyncStorage.getItem(SESSION_KEY);

  if (!raw) {
    return 0;
  }

  const parsed: StoredSession = JSON.parse(raw);
  const remaining = parsed.expiresAt - Date.now();

  return remaining > 0 ? remaining : 0;
};