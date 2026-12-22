"use client";


import { useEffect, type RefObject } from "react";

const clamp = (n: number) => Math.max(-1, Math.min(1, n));

/**
 * Turns cursor, sideways drag, scroll into --look-x / --look-y (-1 to 1 ).
 * Only runs while the element is on screen, never with reduced motion.
 */

export function useLook(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hasMouse = window.matchMedia("(hover: hover)");
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    let visible = false;

    const write = () => {
      el.style.setProperty("--look-x", now.x.toFixed(4));
      el.style.setProperty("--look-y", now.x.toFixed(4));
    };

    // Ease toward target, then stop until something moves again.
    const step = () => {
      now.x += (target.x - now.x) * 0.1;
      now.y += (target.y - now.y) * 0.1;
      const settled =
        Math.abs(target.x - now.x) < 0.002 && Math.abs(target.y - now.y) < 0.002;
      if (settled) Object.assign(now, target);
      write();
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (!frame && visible && !reduced.matches) frame = requestAnimationFrame(step);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!visible) return;
      const isMouse = event.pointerType === "mouse";
      if (!isMouse && !el.contains(event.target as Node)) return;
      const box = el.getBoundingClientRect();
      target.x = clamp(
        (event.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2)
      );
      if (isMouse) {
        target.y = clamp(
          (event.clientY - (box.top + box.height / 2)) / (window.innerHeight / 2)
        );
      }
      wake();
    };
    const onRelease = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      target.x = 0;
      wake();
    };

    // No cursor? Walking past the gate is the scroll.
    const onScroll = () => {
      if (!visible || hasMouse.matches) return;
      const box = el.getBoundingClientRect();
      const half = window.innerHeight / 2;
      target.y = clamp((box.top + box.height / 2 - half) / half);
      wake();
    };

    const onReducedChange = () => {
      if (!reduced.matches) return onScroll();
      cancelAnimationFrame(frame);
      frame = 0;
      Object.assign(now, { x: 0, y: 0 });
      write();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        onScroll();
        wake();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });

    observer.observe(el);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onRelease);
    window.addEventListener("pointercancel", onRelease);
    window.addEventListener("scroll", onScroll, { passive: true });
    reduced.addEventListener("change", onReducedChange);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      window.removeEventListener("scroll", onScroll);
      reduced.removeEventListener("change", onReducedChange);
    };
  }, [ref]);
}
