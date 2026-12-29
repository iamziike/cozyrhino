"use client";

import type { ReactNode } from "react";
import { getNextPeriod } from "@/lib/day-period";

type SunAndMoonProps = {
  sun: ReactNode;
  moon: ReactNode;
};

function moveTimeForward() {
  const { dataset } = document.documentElement;
  dataset.period = getNextPeriod(dataset.period);
}

export function SunAndMoon({ sun, moon }: SunAndMoonProps) {
  return (
    <button
      type="button"
      aria-label="Change the time of day"
      onClick={moveTimeForward}
      className="absolute right-(--orb-right) bottom-(--orb-bottom) cursor-pointer transition-all duration-1000 ease-[steps(20,end)]"
    >
      <span className="block opacity-(--sun)">{sun}</span>
      <span className="absolute pixel-top-4 pixel-left-4 opacity-(--moon)">
        {moon}
      </span>
    </button>
  );
}
