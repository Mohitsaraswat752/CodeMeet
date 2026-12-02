import { useEffect, useRef } from "react";

export default function CursorTrail() {
  const trailRef = useRef(null);
  useEffect(() => {
    const trail = trailRef.current;
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!trail || !finePointer.matches || reducedMotion.matches) return undefined;
    let frame = 0;
    const move = (event) => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        trail.style.transform = `translate3d(${event.clientX + 13}px, ${event.clientY + 13}px, 0) rotate(${(event.clientX % 14) - 7}deg)`;
        trail.classList.add("is-visible");
      });
    };
    const leave = () => trail.classList.remove("is-visible");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); };
  }, []);
  return <span className="cursor-trail" ref={trailRef} aria-hidden="true">✳</span>;
}
