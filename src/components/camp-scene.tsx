"use client";

import { useEffect, useRef, useState } from "react";
import { getNextPeriod } from "@/lib/day-period";
import type { Spot } from "@/scene/layout";
import { type SceneSpots, startScene } from "@/scene/start-scene";

type SceneButtonProps = {
  label: string;
  spot: Spot;
  width: number;
  height: number;
  onClick: () => void;
};

function SceneButton({
  label,
  spot,
  width,
  height,
  onClick
}: SceneButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="absolute -translate-x-1/2 -translate-y-full"
      style={{
        left: `calc(${spot.x} * var(--pixel))`,
        top: `calc(${spot.y} * var(--pixel))`,
        width: `calc(${width} * var(--pixel))`,
        height: `calc(${height} * var(--pixel))`
      }}
    />
  );
}

function moveTimeForward() {
  const { dataset } = document.documentElement;
  dataset.period = getNextPeriod(dataset.period);
}

export function CampScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ReturnType<typeof startScene>>(null);
  const [spots, setSpots] = useState<SceneSpots>(null);

  useEffect(() => {
    const sheet = new Image();
    sheet.onload = () => {
      sceneRef.current = startScene({
        canvas: canvasRef.current,
        sheet,
        onSpotsChange: setSpots
      });
    };
    sheet.src = "/scene/atlas.png";

    return () => {
      sheet.onload = null;
      sceneRef.current?.stop();
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`block transition-opacity duration-700 [image-rendering:pixelated] ${spots ? "" : "opacity-0"}`}
      />
      {spots && (
        <>
          <SceneButton
            label="Change the time of day"
            spot={spots.orb}
            width={36}
            height={36}
            onClick={moveTimeForward}
          />
          <SceneButton
            label="Pet the rhino"
            spot={spots.rhino}
            width={84}
            height={56}
            onClick={() => sceneRef.current.petRhino()}
          />
          <SceneButton
            label="Wave to the camper"
            spot={spots.human}
            width={40}
            height={68}
            onClick={() => sceneRef.current.greetHuman()}
          />
        </>
      )}
    </div>
  );
}
