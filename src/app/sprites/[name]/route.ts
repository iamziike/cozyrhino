import { buildPixelSvg } from "@/lib/build-pixel-svg";
import { joinFrames } from "@/lib/join-frames";
import { animations } from "@/sprites/animations";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(animations).map((name) => ({ name }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;

  return new Response(buildPixelSvg(joinFrames(animations[name])), {
    headers: { "Content-Type": "image/svg+xml" }
  });
}
