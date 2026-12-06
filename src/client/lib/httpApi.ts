import type {
  ClaimRequest,
  ClaimResponse,
  CommunityResponse,
  GameStateResponse,
  JoinResponse,
  LeaderboardResponse,
  PlaceRequest,
  PlaceResponse,
  PreviewResultsRequest,
  ResultsResponse,
  ShareResponse,
  SplashResponse,
} from '../../shared/api';

export type HamletApi = {
  getState(): Promise<GameStateResponse>;
  place(r: PlaceRequest): Promise<PlaceResponse>;
  getResults(): Promise<ResultsResponse>;
  previewResults(r: PreviewResultsRequest): Promise<ResultsResponse>;
  getSplash(): Promise<SplashResponse>;
  share(): Promise<ShareResponse>;
  claim(r: ClaimRequest): Promise<ClaimResponse>;
  community(): Promise<CommunityResponse>;
  join(): Promise<JoinResponse>;
  leaderboard(): Promise<LeaderboardResponse>;
};

const request = async <T>(path: string, body?: unknown): Promise<T> => {
  const init: RequestInit =
    body === undefined
      ? { method: 'GET' }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  const res = await fetch(path, init);
  if (!res.ok) throw new Error(`${path} failed with ${res.status}`);
  const data: T = await res.json();
  return data;
};

export const httpApi: HamletApi = {
  getState: () => request<GameStateResponse>('/api/state'),
  place: (r) => request<PlaceResponse>('/api/place', r),
  getResults: () => request<ResultsResponse>('/api/results'),
  previewResults: (r) => request<ResultsResponse>('/api/results/preview', r),
  getSplash: () => request<SplashResponse>('/api/splash'),
  share: () => request<ShareResponse>('/api/share', {}),
  claim: (r) => request<ClaimResponse>('/api/claim', r),
  community: () => request<CommunityResponse>('/api/community'),
  join: () => request<JoinResponse>('/api/join', {}),
  leaderboard: () => request<LeaderboardResponse>('/api/leaderboard'),
};
