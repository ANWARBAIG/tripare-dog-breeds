import { env } from '../config/env';
import type { Breed, BreedGroup } from '../domain/breed';
import { normalizeBreed, normalizeGroup } from '../domain/normalizeBreed';
import {
  isItemResponse,
  isListResponse,
  readNumber,
  readObject,
} from './guards';
import { fetchJson } from './httpClient';

const PAGE_SIZE = 48;

async function getBreedPage(page: number) {
  const path = `/breeds?page[number]=${page}&page[size]=${PAGE_SIZE}`;
  const body = await fetchJson(env.apiBaseUrl + path);
  if (!isListResponse(body)) {
    throw new Error(`Unexpected response from ${path}`);
  }

  // The response has meta: { pagination: { last: 6 } }.
  const meta = readObject(body, 'meta');
  const pagination = readObject(meta, 'pagination');
  return {
    breeds: body.data.map(normalizeBreed),
    lastPage: readNumber(pagination, 'last') ?? page,
  };
}

// Page 1 tells us how many pages there are. The rest load in parallel,
// and a failed page is reported instead of failing the whole sync.
export async function getAllBreeds() {
  const firstPage = await getBreedPage(1);
  const breeds = [...firstPage.breeds];
  const failedPages: number[] = [];

  const otherPages: number[] = [];
  for (let page = 2; page <= firstPage.lastPage; page++) {
    otherPages.push(page);
  }

  await Promise.all(
    otherPages.map(async page => {
      try {
        const result = await getBreedPage(page);
        breeds.push(...result.breeds);
      } catch {
        failedPages.push(page);
      }
    }),
  );

  return { breeds, failedPages };
}

export async function getBreed(id: string): Promise<Breed> {
  const path = `/breeds/${encodeURIComponent(id)}`;
  const body = await fetchJson(env.apiBaseUrl + path);
  if (!isItemResponse(body)) {
    throw new Error(`Unexpected response from ${path}`);
  }
  return normalizeBreed(body.data);
}

export async function getGroups(): Promise<BreedGroup[]> {
  const body = await fetchJson(`${env.apiBaseUrl}/groups`);
  if (!isListResponse(body)) {
    throw new Error('Unexpected response from /groups');
  }
  return body.data.map(normalizeGroup);
}
