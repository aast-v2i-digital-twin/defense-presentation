import { useState, type ReactNode } from 'react';

export function RehearsalImage({ file, alt, audience, fallback }: { file: string; alt: string; audience: boolean; fallback: ReactNode }) {
  const [missing, setMissing] = useState(false);
  if (audience || missing) return <>{fallback}</>;
  return <img src={'./evidence/' + file} alt={alt} onError={() => setMissing(true)} />;
}
