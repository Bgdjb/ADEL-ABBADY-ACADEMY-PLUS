/**
 * floatingDrag — زراير عائمة بتتحرك (بحث + مساعد ذكي).
 *
 * المستخدم بيسحب الزرار بأصبعه أو بالماوس، ومكانه بيتحفظ على الجهاز،
 * والسحب مش بيفتح الزرار بالغلط (بنفرّق بين السحب والضغط).
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';

export type FloatingPosition = { x: number; y: number };

const MARGIN = 8;

function readPosition(key: string): FloatingPosition | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FloatingPosition;
    if (Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)) return { x: Number(parsed.x), y: Number(parsed.y) };
  } catch {
    /* التخزين مقفول */
  }
  return null;
}

export function useFloatingDrag(storageKey: string) {
  const [position, setPosition] = useState<FloatingPosition | null>(() => readPosition(storageKey));
  const [dragging, setDragging] = useState(false);
  const movedRef = useRef(false);

  const clamp = useCallback((next: FloatingPosition, size: { width: number; height: number }): FloatingPosition => {
    const maxX = Math.max(MARGIN, window.innerWidth - size.width - MARGIN);
    const maxY = Math.max(MARGIN, window.innerHeight - size.height - MARGIN);
    return {
      x: Math.min(maxX, Math.max(MARGIN, next.x)),
      y: Math.min(maxY, Math.max(MARGIN, next.y)),
    };
  }, []);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== undefined && event.button !== 0) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY };
    const origin = { x: rect.left, y: rect.top };
    const size = { width: rect.width, height: rect.height };
    movedRef.current = false;
    let active = false;

    const onMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - start.x;
      const dy = moveEvent.clientY - start.y;
      if (!active && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
      if (!active) {
        active = true;
        movedRef.current = true;
        setDragging(true);
        try {
          element.setPointerCapture?.(event.pointerId);
        } catch {
          /* مش مشكلة */
        }
      }
      moveEvent.preventDefault();
      setPosition(clamp({ x: origin.x + dx, y: origin.y + dy }, size));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setDragging(false);
      setPosition((current) => {
        if (current) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(current));
          } catch {
            /* التخزين مقفول */
          }
        }
        return current;
      });
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }, [clamp, storageKey]);

  /** بنستخدمها جوه onClick عشان السحب مايتحسبش ضغطة. */
  const wasDragged = useCallback(() => movedRef.current, []);

  const style: CSSProperties = useMemo(
    () => (position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : {}),
    [position],
  );

  const reset = useCallback(() => {
    setPosition(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* التخزين مقفول */
    }
  }, [storageKey]);

  return { style, dragging, onPointerDown, wasDragged, reset, position };
}
