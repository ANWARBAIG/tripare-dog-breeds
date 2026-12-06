import { DOG_API_BASE_URL, SYNC_STALE_AFTER_HOURS } from '@env';

const HOUR_MS = 60 * 60 * 1000;

function toPositiveNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  apiBaseUrl: DOG_API_BASE_URL,
  staleAfterMs: toPositiveNumber(SYNC_STALE_AFTER_HOURS, 24) * HOUR_MS,
};
