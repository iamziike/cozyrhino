export function joinFrames(frames: string[][]) {
  return frames[0].map((_, row) => frames.map((frame) => frame[row]).join(""));
}
