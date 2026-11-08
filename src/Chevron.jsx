import React from "react";

const PATHS = {
  left: "M7.5 2.5 4 6l3.5 3.5",
  right: "M4.5 2.5 8 6 4.5 9.5",
  up: "M2.5 7.5 6 4l3.5 3.5",
  down: "M2.5 4.5 6 8l3.5-3.5",
};

export function Chevron({ dir = "right", size = 12, className = "" }) {
  return (
    <svg className={`chevron-svg ${className}`.trim()} viewBox="0 0 12 12" width={size} height={size} aria-hidden="true">
      <path d={PATHS[dir]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
