import { useEffect, useRef } from "react";

export default function CreatedByLavhi() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    // Trigger entrance animation
    el.style.opacity = "0";
    el.style.transform = "translateY(12px)";
    const raf = requestAnimationFrame(() => {
      el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={containerRef} className="flex items-center justify-center py-4">
      <div className="created-by-lavhi-wrapper relative inline-flex items-center gap-2 px-5 py-2 rounded-full border border-purple-700/30 bg-purple-950/20 backdrop-blur-sm overflow-hidden">
        {/* Sweeping shimmer overlay */}
        <span className="created-by-lavhi-shimmer" aria-hidden="true" />

        {/* Sparkle icon */}
        <svg
          className="w-4 h-4 text-purple-400 shrink-0 created-by-lavhi-sparkle"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z" />
          <path
            d="M19 14l.75 2.25L22 17l-2.25.75L19 20l-.75-2.25L16 17l2.25-.75L19 14z"
            opacity="0.6"
          />
          <path
            d="M5 17l.5 1.5L7 19l-1.5.5L5 21l-.5-1.5L3 19l1.5-.5L5 17z"
            opacity="0.4"
          />
        </svg>

        {/* Text */}
        <span className="created-by-lavhi-text text-sm font-medium tracking-wide select-none">
          Created by{" "}
          <span className="created-by-lavhi-name font-bold">Lavhi</span>
        </span>
      </div>
    </div>
  );
}
