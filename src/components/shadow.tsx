import { PixelArt } from "@/components/pixel-art";
import { buildPixelEllipse } from "@/lib/build-pixel-ellipse";

type ShadowProps = {
  width: number;
  height: number;
};

export function Shadow({ width, height }: ShadowProps) {
  return (
    <div className="absolute inset-x-0 -pixel-bottom-2 flex justify-center opacity-30">
      <PixelArt
        rows={buildPixelEllipse(width, height, "o")}
        className="max-w-none shrink-0"
      />
    </div>
  );
}
