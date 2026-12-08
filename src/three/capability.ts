export type Capability = {
  webgl: boolean;
  reducedMotion: boolean;
  lowEnd: boolean;
  /** human-readable reason when the static fallback is used */
  reason: string | null;
};

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function detectCapability(): Capability {
  const forceStatic = new URLSearchParams(window.location.search).has('static3d');
  const webgl = !forceStatic && hasWebGL();
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowEnd = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;

  return {
    webgl,
    reducedMotion,
    lowEnd,
    reason: forceStatic ? 'Static view requested' : webgl ? null : 'WebGL is not available on this device',
  };
}
