"use client";

type RateLimitState = {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number;
};

const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 5 * 60 * 1000;

function now() {
  return Date.now();
}

function readState(key: string): RateLimitState {
  if (typeof window === 'undefined') {
    return { count: 0, firstAttemptAt: 0, lockedUntil: 0 };
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { count: 0, firstAttemptAt: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<RateLimitState>;
    return {
      count: Number(parsed.count) || 0,
      firstAttemptAt: Number(parsed.firstAttemptAt) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    };
  } catch {
    return { count: 0, firstAttemptAt: 0, lockedUntil: 0 };
  }
}

function writeState(key: string, state: RateLimitState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(state));
}

function clearState(key: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(key);
}

function secondsRemaining(timestamp: number) {
  return Math.max(1, Math.ceil((timestamp - now()) / 1000));
}

export function createRateLimiter(key: string, maxAttempts: number) {
  return {
    check() {
      const state = readState(key);
      const current = now();

      if (state.lockedUntil > current) {
        const seconds = secondsRemaining(state.lockedUntil);
        return {
          limited: true,
          message: `Too many attempts. Try again in ${Math.ceil(seconds / 60)} minute${seconds > 60 ? 's' : ''}.`,
        };
      }

      if (state.firstAttemptAt && current - state.firstAttemptAt > WINDOW_MS) {
        clearState(key);
      }

      return { limited: false, message: '' };
    },
    recordFailure() {
      const current = now();
      const state = readState(key);
      const firstAttemptAt = state.firstAttemptAt && current - state.firstAttemptAt <= WINDOW_MS
        ? state.firstAttemptAt
        : current;
      const count = firstAttemptAt === state.firstAttemptAt ? state.count + 1 : 1;
      const lockedUntil = count >= maxAttempts ? current + LOCK_MS : 0;

      writeState(key, { count, firstAttemptAt, lockedUntil });

      if (lockedUntil) {
        return `Too many attempts. Try again in ${Math.ceil(LOCK_MS / 60000)} minutes.`;
      }

      const remaining = Math.max(0, maxAttempts - count);
      return `${remaining} attempt${remaining === 1 ? '' : 's'} left before a temporary lock.`;
    },
    reset() {
      clearState(key);
    },
  };
}
