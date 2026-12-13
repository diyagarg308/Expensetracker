import React, { useEffect, useRef } from "react";

const FLOATING_SPARKS = [
  { id: 1, left: "6%", top: "16%", delay: "0s", size: 7 },
  { id: 2, left: "18%", top: "76%", delay: "1.1s", size: 9 },
  { id: 3, left: "31%", top: "24%", delay: "2.3s", size: 6 },
  { id: 4, left: "48%", top: "84%", delay: "0.6s", size: 8 },
  { id: 5, left: "64%", top: "18%", delay: "1.8s", size: 7 },
  { id: 6, left: "78%", top: "68%", delay: "2.9s", size: 10 },
  { id: 7, left: "90%", top: "14%", delay: "0.9s", size: 6 },
  { id: 8, left: "12%", top: "48%", delay: "3.4s", size: 7 },
  { id: 9, left: "42%", top: "52%", delay: "2.1s", size: 5 },
  { id: 10, left: "84%", top: "42%", delay: "1.5s", size: 8 },
  { id: 11, left: "54%", top: "10%", delay: "3.1s", size: 6 },
  { id: 12, left: "26%", top: "90%", delay: "0.4s", size: 7 },
];

/**
 * Interactive dark-space ambient VFX layer.
 * Updates CSS variables (--mx, --my) directly on the DOM node so mouse-tracking
 * spotlight effects stay 60fps without triggering React re-renders.
 */
const VfxBackground = React.memo(function VfxBackground() {
  const layerRef = useRef(null);

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!layerRef.current) return;
      layerRef.current.style.setProperty("--mx", `${e.clientX}px`);
      layerRef.current.style.setProperty("--my", `${e.clientY}px`);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  return (
    <div ref={layerRef} className="vfx-backdrop" aria-hidden="true">
      <div className="vfx-grid" />
      <div className="vfx-horizon-glow" />
      <div className="vfx-orb orb-gold" />
      <div className="vfx-orb orb-emerald" />
      <div className="vfx-orb orb-violet" />
      <div className="vfx-orb orb-cyan" />
      <div className="vfx-spotlight" />
      {FLOATING_SPARKS.map((spark) => (
        <span
          key={spark.id}
          className="vfx-spark"
          style={{
            left: spark.left,
            top: spark.top,
            width: `${spark.size}px`,
            height: `${spark.size}px`,
            animationDelay: spark.delay,
          }}
        />
      ))}
    </div>
  );
});

export default VfxBackground;
