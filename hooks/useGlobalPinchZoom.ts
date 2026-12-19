import { useEffect } from 'react';

const MIN_SCALE = 1;
const MAX_SCALE = 3;
const SNAP_RESET_THRESHOLD = 1.06;

function getTouchDistance(t1: Touch, t2: Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

function getTouchMidpoint(t1: Touch, t2: Touch): { x: number; y: number } {
  return {
    x: (t1.clientX + t2.clientX) / 2,
    y: (t1.clientY + t2.clientY) / 2,
  };
}

function shouldSkipTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('.maplibregl-canvas, .maplibregl-map, [data-no-global-pinch]'));
}

export function useGlobalPinchZoom(): void {
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;

    let scale = 1;
    let tx = 0;
    let ty = 0;

    let isPinching = false;
    let isPanning = false;
    let startDist = 0;
    let startScale = 1;
    let startMidX = 0;
    let startMidY = 0;
    let startTx = 0;
    let startTy = 0;

    const applyTransform = (animate: boolean) => {
      if (scale <= 1.001) {
        scale = 1;
        tx = 0;
        ty = 0;
      } else {
        const maxTx = ((scale - 1) * window.innerWidth) / 2;
        const maxTy = ((scale - 1) * window.innerHeight) / 2;
        tx = Math.min(maxTx, Math.max(-maxTx, tx));
        ty = Math.min(maxTy, Math.max(-maxTy, ty));
      }

      root.style.transition = animate ? 'transform 0.18s ease-out' : 'none';
      if (scale === 1 && tx === 0 && ty === 0) {
        root.style.transform = '';
        root.style.transformOrigin = '';
      } else {
        root.style.transformOrigin = 'center center';
        root.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (shouldSkipTarget(e.target)) return;

      if (e.touches.length === 2) {
        isPinching = true;
        isPanning = false;
        startDist = getTouchDistance(e.touches[0], e.touches[1]);
        startScale = scale;
        const mid = getTouchMidpoint(e.touches[0], e.touches[1]);
        startMidX = mid.x;
        startMidY = mid.y;
        startTx = tx;
        startTy = ty;
      } else if (e.touches.length === 1 && scale > 1.02) {
        isPanning = true;
        startMidX = e.touches[0].clientX;
        startMidY = e.touches[0].clientY;
        startTx = tx;
        startTy = ty;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isPinching && e.touches.length === 2) {
        e.preventDefault();
        const dist = getTouchDistance(e.touches[0], e.touches[1]);
        if (startDist <= 0) return;

        const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, startScale * (dist / startDist)));
        const mid = getTouchMidpoint(e.touches[0], e.touches[1]);

        if (nextScale <= 1.001) {
          scale = 1;
          tx = 0;
          ty = 0;
        } else {
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight / 2;
          const ratio = nextScale / startScale;
          tx = (mid.x - cx) - ratio * (startMidX - cx - startTx);
          ty = (mid.y - cy) - ratio * (startMidY - cy - startTy);
          scale = nextScale;
        }
        applyTransform(false);
      } else if (isPanning && e.touches.length === 1 && scale > 1.02) {
        e.preventDefault();
        tx = startTx + (e.touches[0].clientX - startMidX);
        ty = startTy + (e.touches[0].clientY - startMidY);
        applyTransform(false);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        isPinching = false;
      }
      if (e.touches.length === 0) {
        isPanning = false;
        if (scale <= SNAP_RESET_THRESHOLD) {
          scale = 1;
          tx = 0;
          ty = 0;
          applyTransform(true);
        }
      } else if (e.touches.length === 1 && scale > SNAP_RESET_THRESHOLD) {
        isPanning = true;
        startMidX = e.touches[0].clientX;
        startMidY = e.touches[0].clientY;
        startTx = tx;
        startTy = ty;
      }
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd, { passive: true });
    document.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('touchcancel', onTouchEnd);
      root.style.transform = '';
      root.style.transformOrigin = '';
      root.style.transition = '';
    };
  }, []);
}

