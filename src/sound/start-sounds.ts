type LoopName = "birds" | "crickets" | "wind" | "fire";

const loopNames: LoopName[] = ["birds", "crickets", "wind", "fire"];

const periodVolumes: Record<string, Record<LoopName, number>> = {
  sunrise: { birds: 1, crickets: 0, wind: 0.25, fire: 0.6 },
  morning: { birds: 0.8, crickets: 0, wind: 0.35, fire: 0.45 },
  afternoon: { birds: 0.5, crickets: 0, wind: 0.5, fire: 0.45 },
  sunset: { birds: 0.35, crickets: 0.15, wind: 0.35, fire: 0.65 },
  evening: { birds: 0, crickets: 0.5, wind: 0.3, fire: 0.8 },
  night: { birds: 0, crickets: 0.6, wind: 0.25, fire: 0.8 }
};

// MP3 adds a little silence at both ends of a file. Each loop is a whole number
// of seconds with some of itself repeated around it, so the silence is skipped.
const loopMargin = 0.15;

export function startSounds() {
  const context = new AudioContext();
  const root = document.documentElement;

  const loadSound = async (name: string) => {
    const response = await fetch(`/sounds/${name}.mp3`);
    return context.decodeAudioData(await response.arrayBuffer());
  };

  const createVolume = (volume: number, output: AudioNode) => {
    const gain = new GainNode(context, { gain: volume });
    gain.connect(output);
    return gain;
  };

  const flames = createVolume(1, context.destination);
  const loops = loopNames.map((name) => ({
    name,
    gain: createVolume(0, name === "fire" ? flames : context.destination)
  }));

  const followPeriod = () => {
    const volumes = periodVolumes[root.dataset.period];
    loops.forEach(({ name, gain }) =>
      gain.gain.setTargetAtTime(volumes[name], context.currentTime, 0.8)
    );
  };

  loops.forEach(async ({ name, gain }) => {
    const buffer = await loadSound(name);
    const source = new AudioBufferSourceNode(context, {
      buffer,
      loop: true,
      loopStart: loopMargin,
      loopEnd: loopMargin + Math.floor(buffer.duration)
    });
    source.connect(gain);
    source.start(0, loopMargin);
  });
  const burst = loadSound("fire-burst");

  followPeriod();
  const periodObserver = new MutationObserver(followPeriod);
  periodObserver.observe(root, { attributeFilter: ["data-period"] });

  const state = { isOn: true, burst: null as AudioBufferSourceNode };
  const updatePlaying = () =>
    state.isOn && !document.hidden ? context.resume() : context.suspend();
  document.addEventListener("visibilitychange", updatePlaying);

  return {
    setOn(isOn: boolean) {
      state.isOn = isOn;
      updatePlaying();
    },
    async playBurst() {
      const source = new AudioBufferSourceNode(context, {
        buffer: await burst
      });
      source.connect(context.destination);
      state.burst?.stop();
      state.burst = source;
      source.start();

      // Louder and quieter together with the flames on screen.
      const now = context.currentTime;
      flames.gain.cancelScheduledValues(now);
      flames.gain.setTargetAtTime(2.2, now, 0.15);
      flames.gain.setTargetAtTime(1, now + 5, 2);
    },
    stop() {
      periodObserver.disconnect();
      document.removeEventListener("visibilitychange", updatePlaying);
      context.close();
    }
  };
}
