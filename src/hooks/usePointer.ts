import { useEffect, useRef } from 'react';

export function usePointer() {
  const isPointerDownRef = useRef(false);

  useEffect(() => {
    const handlePointerDown = () => {
      isPointerDownRef.current = true;
    };

    const handlePointerRelease = () => {
      isPointerDownRef.current = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) handlePointerRelease();
    };

    window.addEventListener('pointerdown', handlePointerDown, { capture: true });
    window.addEventListener('pointerup', handlePointerRelease);
    window.addEventListener('pointercancel', handlePointerRelease);
    window.addEventListener('blur', handlePointerRelease);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('pointerup', handlePointerRelease);
      window.removeEventListener('pointercancel', handlePointerRelease);
      window.removeEventListener('blur', handlePointerRelease);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return isPointerDownRef;
}
