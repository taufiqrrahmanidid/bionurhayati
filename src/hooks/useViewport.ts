import { useEffect, useState } from 'react';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type ScreenOrientation = 'portrait' | 'landscape';

export interface ViewportInfo {
  width: number;
  height: number;
  device: DeviceType;
  orientation: ScreenOrientation;
  isCompactLandscape: boolean;
  isWideDesktop: boolean;
  isTouch: boolean;
}

function readViewport(): ViewportInfo {
  if (typeof window === 'undefined') {
    return {
      width: 1440,
      height: 900,
      device: 'desktop',
      orientation: 'landscape',
      isCompactLandscape: false,
      isWideDesktop: false,
      isTouch: false,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const orientation: ScreenOrientation = width >= height ? 'landscape' : 'portrait';

  let device: DeviceType = 'desktop';
  if (width < 640 || (orientation === 'landscape' && height < 500)) {
    device = 'mobile';
  } else if (width < 1024) {
    device = 'tablet';
  }

  const isCompactLandscape = orientation === 'landscape' && height < 540;
  const isWideDesktop = width >= 1536;
  const isTouch =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;

  return {
    width,
    height,
    device,
    orientation,
    isCompactLandscape,
    isWideDesktop,
    isTouch,
  };
}

export function useViewport(): ViewportInfo {
  const [viewport, setViewport] = useState<ViewportInfo>(readViewport);

  useEffect(() => {
    let rafId = 0;

    const handleUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setViewport(readViewport());
      });
    };

    window.addEventListener('resize', handleUpdate, { passive: true });
    window.addEventListener('orientationchange', handleUpdate, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
    };
  }, []);

  return viewport;
}
