export type Evidence = 'concept' | 'illustrative' | 'measured' | 'published' | 'pending';
export type Visual = 'cover' | 'intro-film' | 'transition' | 'road' | 'flow' | 'architecture' | 'forecast' | 'signal'
  | 'forecast-results' | 'imu-results' | 'video' | 'hardware' | 'hardware-components' | 'text' | 'votes' | 'protocol' | 'phases'
  | 'simulation-map' | 'authentication' | 'network-results' | 'camera-model' | 'camera-metrics'
  | 'camera-clips' | 'camera-data' | 'directions' | 'conclusion' | 'hardware-link' | 'limitations' | 'crypto-motivation';

export interface Scene {
  id: string;
  /** Header label when it differs from the section title. */
  topic?: string;
  section: string;
  owner: string;
  title: string;
  seconds: number;
  sources: readonly string[];
  content: string[];
  steps: string[];
  assets: { path: string; status: 'required' | 'pending' | 'local' }[];
  evidence: Evidence;
  visual: Visual;
  diagram?: string[];
  placeholder?: boolean;
  provisional?: boolean;
}

export interface Section {
  id: string;
  title: string;
  seconds: number;
  speakers: Record<string, number>;
}
