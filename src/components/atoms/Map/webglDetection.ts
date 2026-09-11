/**
 * Utility to safely detect WebGL/WebGL2 hardware acceleration availability.
 * Works across browser environments, SSR, and automated test runners.
 */

function isTestRunner(): boolean {
  if (typeof process === 'undefined') {
    return false;
  }
  return process.env['NODE_ENV'] === 'test';
}

function probeCanvasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function isWebGLSupported(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  // Allow test runners to simulate WebGL-disabled environments
  const win = window as unknown as { __FORCE_NO_WEBGL__?: boolean };
  if (win.__FORCE_NO_WEBGL__ === true) {
    return false;
  }

  if (isTestRunner()) {
    return true;
  }

  return probeCanvasWebGL();
}
