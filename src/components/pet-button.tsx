"use client";

import { type ReactNode, useState } from "react";

type PetButtonProps = {
  rhino: ReactNode;
  restingBird: ReactNode;
  flyingBird: ReactNode;
  heart: ReactNode;
};

export function PetButton({
  rhino,
  restingBird,
  flyingBird,
  heart
}: PetButtonProps) {
  const [petCount, setPetCount] = useState(0);
  const isPetted = petCount > 0;

  function petRhino() {
    setPetCount((count) => count + 1);
  }

  return (
    <button
      type="button"
      aria-label="Pet the rhino"
      onClick={petRhino}
      className="relative shrink-0 cursor-pointer"
    >
      {/* A new key restarts the animations on every click. */}
      <span key={petCount} className={isPetted ? "block animate-hop" : "block"}>
        {rhino}
        <span
          className={`absolute -top-[calc(3*var(--pixel))] left-[calc(10*var(--pixel))] ${isPetted ? "animate-away" : ""}`}
        >
          {restingBird}
        </span>
      </span>
      {isPetted && (
        <span key={`reaction-${petCount}`}>
          <span className="absolute -top-[calc(3*var(--pixel))] left-[calc(10*var(--pixel))] animate-flight">
            {flyingBird}
          </span>
          <span className="absolute -top-[calc(6*var(--pixel))] left-[calc(32*var(--pixel))] animate-float-away">
            {heart}
          </span>
        </span>
      )}
    </button>
  );
}
