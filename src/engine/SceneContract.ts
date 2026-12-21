export type Evidence = 'concept' | 'illustrative' | 'measured' | 'pending';
export type Visual = 'cover' | 'transition' | 'road' | 'flow' | 'forecast' | 'signal' | 'forecast-results' | 'imu-results' | 'video' | 'hardware' | 'text';

export interface Scene {
  id: string;
  section: string;
  owner: string;
  title: string;
  seconds: number;
  sources: readonly string[];
  content: string[];
  steps: string[];
  assets: { path: string; status: 'required' | 'pending' }[];
  evidence: Evidence;
  visual: Visual;
  diagram?: string[];
  placeholder?: boolean;
}

export interface Section {
  id: string;
  title: string;
  seconds: number;
  speakers: Record<string, number>;
}
