// The local preview (vite.preview.config.ts) aliases './httpApi' to the in-memory mock.
import { httpApi } from './httpApi';
import type { HamletApi } from './httpApi';

export type { HamletApi };
export const api: HamletApi = httpApi;
