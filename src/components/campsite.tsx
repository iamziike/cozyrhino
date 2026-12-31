"use client";

import { useEffect, useRef, useState } from "react";
import { AtlasSprite } from "@/components/atlas-sprite";
import { SoundButton } from "@/components/sound-button";
import { site } from "@/constants/site";
import { getNextPeriod, getPeriod } from "@/lib/day-period";
import { preventZoom } from "@/lib/prevent-zoom";
import { startScene } from "@/scene/start-scene";
import { startSounds } from "@/sound/start-sounds";

type SceneButtonProps = {
  label: string;
  follows: "orb" | "rhino" | "human" | "fire" | "bird";
  width: number;
  height: number;
  onClick: () => void;
};

// The scene moves each button along with whatever it follows.
function SceneButton({
  label,
  follows,
  width,
  height,
  onClick
}: SceneButtonProps) {
  return (
    <button
      type="button"
      hidden
      aria-label={label}
      data-follows={follows}
      onClick={onClick}
      className="absolute origin-bottom -translate-x-1/2 -translate-y-full"
      style={{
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

export function Campsite() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sceneRef = useRef<ReturnType<typeof startScene>>(null);
  const soundsRef = useRef<ReturnType<typeof startSounds>>(null);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const sheet = new Image();
    sheet.onload = () => {
      sceneRef.current = startScene({
        canvas: canvasRef.current,
        sheet,
        title: titleRef.current
      });
      setIsReady(true);
    };
    sheet.src = "/scene/atlas.png";

    return () => {
      sheet.onload = null;
      sceneRef.current?.stop();
      soundsRef.current?.stop();
      soundsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const clock = { period: getPeriod(new Date().getHours()) };
    const timer = setInterval(() => {
      const period = getPeriod(new Date().getHours());
      if (period === clock.period) return;
      clock.period = period;
      document.documentElement.dataset.period = period;
    }, 60_000);

    return () => clearInterval(timer);
  }, []);

  useEffect(preventZoom, []);

  // Puts the new buttons in place, also when reduced motion keeps the scene still.
  useEffect(() => {
    if (isReady) sceneRef.current.draw();
  }, [isReady]);

  const changeSound = (isOn: boolean) => {
    soundsRef.current ??= startSounds();
    soundsRef.current.setOn(isOn);
    setIsSoundOn(isOn);
  };

  // Browsers only allow sound after a click, so the first one wakes the forest.
  const wakeForest = () => {
    if (!soundsRef.current) changeSound(true);
  };

  const feedFire = () => {
    sceneRef.current.feedFire();
    soundsRef.current.playBurst();
  };

  return (
    <section className="relative h-svh min-h-120 overflow-hidden bg-(image:--sky)">
      <h1
        ref={titleRef}
        className="flex flex-wrap items-start justify-center gap-x-[calc(6*var(--pixel))] px-4 pt-[4svh] sm:pt-[7svh]"
      >
        <span className="sr-only">{site.name}</span>
        <AtlasSprite name="wordCozy" />
        <AtlasSprite name="wordRhino" />
      </h1>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute top-0 left-0 transition-opacity duration-700 [image-rendering:pixelated] ${isReady ? "" : "opacity-0"}`}
      />
      {isReady && (
        <div onClickCapture={wakeForest}>
          <SceneButton
            label="Change the time of day"
            follows="orb"
            width={36}
            height={36}
            onClick={moveTimeForward}
          />
          <SceneButton
            label="Feed the fire"
            follows="fire"
            width={46}
            height={48}
            onClick={feedFire}
          />
          <SceneButton
            label="Pet the rhino"
            follows="rhino"
            width={84}
            height={56}
            onClick={() => sceneRef.current.touchRhino()}
          />
          <SceneButton
            label="Wave to the camper"
            follows="human"
            width={40}
            height={68}
            onClick={() => sceneRef.current.touchCamper()}
          />
          <SceneButton
            label="Startle the bird"
            follows="bird"
            width={26}
            height={24}
            onClick={() => sceneRef.current.touchBird()}
          />
        </div>
      )}
      <div className="pointer-events-none relative mt-3 text-center sm:mt-6">
        <p className="mb-3 px-4 text-base text-cream pixel-outline sm:mb-5 sm:text-3xl">
          {site.description}
        </p>
        <a
          href={`mailto:${site.email}`}
          className="pointer-events-auto pixel-button max-sm:px-5 max-sm:py-2 max-sm:text-xl"
        >
          Say hello
        </a>
      </div>
      <SoundButton isOn={isSoundOn} onClick={() => changeSound(!isSoundOn)} />
    </section>
  );
}
