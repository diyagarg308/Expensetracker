import React from "react";

const PARTICLES = [
  { id: 1, dx: "-140px", dy: "-110px", color: "#f5a623", rot: "-45deg" },
  { id: 2, dx: "-95px", dy: "-145px", color: "#20a36a", rot: "35deg" },
  { id: 3, dx: "-35px", dy: "-160px", color: "#7568c9", rot: "60deg" },
  { id: 4, dx: "35px", dy: "-155px", color: "#38bdf8", rot: "-30deg" },
  { id: 5, dx: "95px", dy: "-140px", color: "#f5a623", rot: "45deg" },
  { id: 6, dx: "145px", dy: "-100px", color: "#ed6257", rot: "-55deg" },
  { id: 7, dx: "-160px", dy: "-40px", color: "#38bdf8", rot: "25deg" },
  { id: 8, dx: "160px", dy: "-45px", color: "#20a36a", rot: "-40deg" },
  { id: 9, dx: "-110px", dy: "40px", color: "#ed6257", rot: "70deg" },
  { id: 10, dx: "110px", dy: "45px", color: "#7568c9", rot: "-65deg" },
  { id: 11, dx: "-55px", dy: "-95px", color: "#fde047", rot: "15deg" },
  { id: 12, dx: "60px", dy: "-90px", color: "#34d399", rot: "-20deg" },
];

/**
 * Renders a celebratory CSS particle burst whenever `burstKey` increments.
 * Keying the container on `burstKey` restarts the CSS animation cleanly
 * without extra state updates inside useEffect.
 */
const ConfettiBurst = React.memo(function ConfettiBurst({ burstKey }) {
  if (!burstKey) return null;

  return (
    <div className="confetti-layer" key={burstKey} aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            "--dx": p.dx,
            "--dy": p.dy,
            "--rot": p.rot,
            backgroundColor: p.color,
          }}
        />
      ))}
    </div>
  );
});

export default ConfettiBurst;
