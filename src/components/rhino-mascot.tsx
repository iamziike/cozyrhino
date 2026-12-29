"use client";

import { useState } from "react";
import { PixelArt } from "@/components/pixel-art";
import { bird } from "@/sprites/bird";
import { heart } from "@/sprites/campsite";
import {
  rhinoBody,
  rhinoEyes,
  rhinoHead,
  rhinoLegs,
  rhinoLids,
  rhinoScarf,
  rhinoTail
} from "@/sprites/rhino";

export function RhinoMascot() {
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
      className="relative cursor-pointer"
    >
      {/* A new key restarts the hop on every click. */}
      <span key={petCount} className={isPetted ? "block animate-hop" : "block"}>
        <PixelArt
          rows={rhinoTail}
          className="absolute inset-0 origin-[10%_45%] animate-swish"
        />
        <PixelArt rows={rhinoLegs} />
        <span className="absolute inset-0 animate-breathe">
          <PixelArt rows={rhinoBody} className="absolute inset-0" />
          <PixelArt rows={rhinoScarf} className="absolute inset-0" />
        </span>
        <span className="absolute inset-0 animate-nod">
          <PixelArt rows={rhinoHead} className="absolute inset-0" />
          <PixelArt rows={rhinoEyes} className="absolute inset-0" />
          <PixelArt
            rows={rhinoLids}
            className="absolute inset-0 animate-blink"
          />
        </span>
      </span>
      <span
        key={`bird-${petCount}`}
        className={`absolute top-0 left-[calc(5*var(--pixel))] ${isPetted ? "animate-flutter" : "animate-peck"}`}
      >
        <PixelArt rows={bird} />
      </span>
      {isPetted && (
        <span
          key={`heart-${petCount}`}
          className="absolute -top-[calc(6*var(--pixel))] left-[calc(27*var(--pixel))] animate-float-away"
        >
          <PixelArt rows={heart} />
        </span>
      )}
    </button>
  );
}
