// The API returns plain JSON, typed as `unknown`. These helpers check its
// shape at runtime so the rest of the app can use real types without `any`.

import type {
  ApiItemResponse,
  ApiListResponse,
  ApiResource,
  JsonObject,
} from './apiTypes';

export function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isResource(value: unknown): value is ApiResource {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.type === 'string' &&
    isObject(value.attributes)
  );
}

export function isListResponse(value: unknown): value is ApiListResponse {
  return (
    isObject(value) && Array.isArray(value.data) && value.data.every(isResource)
  );
}

export function isItemResponse(value: unknown): value is ApiItemResponse {
  return isObject(value) && isResource(value.data);
}

export function readString(source: JsonObject, key: string): string | null {
  const value = source[key];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

export function readNumber(source: JsonObject, key: string): number | null {
  const value = source[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function readObject(source: JsonObject, key: string): JsonObject {
  const value = source[key];
  return isObject(value) ? value : {};
}

export function readStringList(source: JsonObject, key: string): string[] {
  const value = source[key];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (item): item is string => typeof item === 'string' && item.trim() !== '',
  );
}

export function readObjectList(source: JsonObject, key: string): JsonObject[] {
  const value = source[key];
  return Array.isArray(value) ? value.filter(isObject) : [];
}
