type SoundButtonProps = {
  isOn: boolean;
  onClick: () => void;
};

const speaker = "M1 5h2v4h-2zM3 4h1v6h-1zM4 3h1v8h-1zM5 2h1v10h-1z";
const waves = "M8 5h1v4h-1zM10 3h1v1h-1zM11 4h1v6h-1zM10 10h1v1h-1z";
const cross = "M8 5h1v1h-1zM9 6h1v2h-1zM8 8h1v1h-1zM10 5h1v1h-1zM10 8h1v1h-1z";

export function SoundButton({ isOn, onClick }: SoundButtonProps) {
  return (
    <button
      type="button"
      aria-label="Sound"
      aria-pressed={isOn}
      onClick={onClick}
      className="absolute right-4 bottom-4 pixel-button p-2 sm:right-6 sm:bottom-6"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 14 14"
        shapeRendering="crispEdges"
        fill="currentColor"
        className="size-[calc(14*var(--pixel))]"
      >
        <path d={speaker + (isOn ? waves : cross)} />
      </svg>
    </button>
  );
}
