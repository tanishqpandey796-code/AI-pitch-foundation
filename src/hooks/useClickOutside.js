import { useEffect } from 'react';

/**
 * Invokes `onOutside` when user clicks outside `ref` or presses Escape.
 */
export function useClickOutside(ref, isOpen, onOutside) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        onOutside?.();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onOutside?.();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, isOpen, onOutside]);
}
