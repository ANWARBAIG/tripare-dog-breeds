const MAX_RETRIES = 3;
const TIMEOUT_MS = 10_000;
const BASE_DELAY_MS = 500;

export class HttpError extends Error {
  status: number;

  constructor(status: number, url: string) {
    super(`Request to ${url} failed with status ${status}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

// Network errors, timeouts, 429 and 5xx can succeed on a second try. A 404 won't.
function shouldRetry(error: unknown): boolean {
  if (!(error instanceof HttpError)) {
    return true;
  }
  return error.status === 429 || error.status >= 500;
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url: string): Promise<unknown> {
  // fetch has no timeout of its own, so we cancel it ourselves.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new HttpError(response.status, url);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// Exponential backoff: waits ~0.5s, 1s, 2s. The random part (jitter) stops
// many devices that failed together from all retrying at the same moment.
function getRetryDelay(attempt: number): number {
  return BASE_DELAY_MS * 2 ** attempt + Math.random() * BASE_DELAY_MS;
}

// One first try plus up to MAX_RETRIES retries.
export async function fetchJson(url: string): Promise<unknown> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fetchWithTimeout(url);
    } catch (error) {
      lastError = error;
      if (!shouldRetry(error)) {
        break;
      }
      const hasRetriesLeft = attempt < MAX_RETRIES;
      if (hasRetriesLeft) {
        await wait(getRetryDelay(attempt));
      }
    }
  }

  throw lastError;
}
